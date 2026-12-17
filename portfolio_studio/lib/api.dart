import 'dart:convert';

import 'package:http/http.dart' as http;

class ApiException implements Exception {
  ApiException(this.message, [this.statusCode = 0]);
  final String message;
  final int statusCode;
  @override
  String toString() => message;
}

class PortfolioApi {
  PortfolioApi(String baseUrl)
    : baseUrl = baseUrl.replaceAll(RegExp(r'/$'), '');
  final String baseUrl;
  String? token;

  Future<dynamic> request(
    String path, {
    String method = 'GET',
    Object? body,
  }) async {
    final uri = Uri.parse('$baseUrl$path');
    if (!['http', 'https'].contains(uri.scheme) || uri.host.isEmpty) {
      throw ApiException('Enter a complete backend URL.');
    }
    final request = http.Request(method, uri)
      ..headers['X-Portfolio-Client'] = 'native';
    if (token != null) request.headers['Authorization'] = 'Bearer $token';
    if (body != null) {
      request.headers['Content-Type'] = 'application/json';
      request.body = jsonEncode(body);
    }
    try {
      final streamed = await request.send().timeout(
        const Duration(seconds: 35),
      );
      final response = await http.Response.fromStream(streamed);
      final data = response.body.isEmpty
          ? <String, dynamic>{}
          : jsonDecode(response.body);
      if (response.statusCode >= 400) {
        throw ApiException(
          data is Map && data['error'] is String
              ? data['error'] as String
              : 'Request failed (${response.statusCode}).',
          response.statusCode,
        );
      }
      return data;
    } on ApiException {
      rethrow;
    } catch (_) {
      throw ApiException(
        'Cannot reach the backend. Check its URL and connection.',
      );
    }
  }

  Future<void> login(String username, String password) async {
    final result = await request(
      '/api/auth/login',
      method: 'POST',
      body: {'username': username, 'password': password},
    ) as Map;
    token = result['token'] as String?;
    if (token == null) {
      throw ApiException(
        'The backend does not support native sign in. Update the backend.',
      );
    }
  }

  Future<void> logout() async {
    try {
      await request('/api/auth/logout', method: 'POST');
    } finally {
      token = null;
    }
  }

  Future<Map<String, dynamic>> content() async =>
      Map<String, dynamic>.from(await request('/api/content') as Map);

  Future<List<Map<String, dynamic>>> messages() async =>
      (await request('/api/messages') as List)
          .map((item) => Map<String, dynamic>.from(item as Map))
          .toList();

  Future<int> save(Map<String, dynamic> content, int revision) async {
    final result = await request(
      '/api/content',
      method: 'PUT',
      body: {'content': content, 'revision': revision},
    ) as Map;
    return result['revision'] as int;
  }

  Future<void> setMessageStatus(String id, String status) async =>
      request('/api/messages/$id', method: 'PATCH', body: {'status': status});

  Future<String> uploadImage(List<int> bytes, String mimeType) async {
    final result = await request(
      '/api/uploads/image',
      method: 'POST',
      body: {'data': base64Encode(bytes), 'mimeType': mimeType},
    ) as Map;
    return result['url'] as String;
  }
}
