import type { PortfolioContent } from "./schema.js";

export const seedContent: PortfolioContent = {
  profile: {
    name: "Yohannes Amsalu",
    role: "Full-stack developer",
    location: "Ethiopia",
    headline: "Thoughtful code. Real-world impact.",
    intro:
      "I turn ideas into useful digital experiences. From the first interface to the last API, I build web applications that work beautifully, inside and out.",
    about:
      "I’m Yohannes, a full-stack developer with a background in Software Engineering at Bahir Dar University. I enjoy turning real business needs into clear, practical web applications.\n\nMy work spans ecommerce, digital menus, and content management systems. I connect thoughtful interfaces with reliable APIs and databases, so the people using a product can focus on what matters.\n\nI’m always learning, experimenting with AI, and looking for better ways to build. I care about the small details, readable code, and making the next developer’s job a little easier.",
    availability: "Open to projects & collaborations",
    email: "",
    github: "https://github.com/YOHANNESAMSALU",
    telegram: "",
    whatsapp: "",
    portrait: "/profile_image.webp",
  },
  skills: [
    {
      category: "Frontend",
      items: [
        "Next.js",
        "React.js",
        "TypeScript",
        "JavaScript",
        "Tailwind CSS",
        "HTML",
        "CSS",
      ],
    },
    { category: "Backend & data", items: ["Node.js", "REST APIs", "MySQL"] },
    { category: "Exploring & building with", items: ["AI", "Git", "GitHub"] },
  ],
  services: [
    {
      title: "Web applications",
      description:
        "Responsive, accessible interfaces built with Next.js and React. Clear user journeys, thoughtful interactions, and reusable components.",
    },
    {
      title: "APIs & databases",
      description:
        "The foundations behind the interface. Node.js services, REST APIs, and MySQL databases that keep your application connected.",
    },
    {
      title: "Admin & content systems",
      description:
        "Practical dashboards that put you in control. Manage products, menus, and content without editing a line of code.",
    },
  ],
  projects: [
    {
      id: "1b6d2b7f-6908-4c26-83bd-c53a47d453b4",
      slug: "green-market-hub",
      title: "Green Market Hub",
      category: "Ecommerce",
      summary:
        "An ecommerce experience that brings products and customers together in one easy-to-explore storefront.",
      description:
        "Green Market Hub is an ecommerce project built around the everyday journey of discovering products and shopping online. The customer storefront brings the product experience together in a responsive web application.",
      challenge:
        "Make an online storefront feel straightforward to explore, with a clear path from discovering a product to taking the next step.",
      solution:
        "A focused shopping interface, reusable product components, and a structure that can grow alongside the marketplace.",
      technologies: ["React.js", "Node.js", "REST APIs", "MySQL"],
      features: [
        "Customer-facing storefront",
        "Responsive shopping experience",
        "Reusable product interfaces",
      ],
      liveUrl: "https://green-market-hub-ecommerce-customer.vercel.app/",
      githubUrl: "",
      image: "",
      accent: "green",
      featured: true,
      published: true,
    },
    {
      id: "99e2a7ca-edc8-4ed0-b934-b9897416b256",
      slug: "digital-qr-menu",
      title: "Digital QR Menu",
      category: "Hospitality · CMS",
      summary:
        "A digital QR menu for hotels, restaurants, and cafés. Scan, explore, and keep every menu up to date with an admin CMS.",
      description:
        "A QR-based digital menu system designed for hotels, restaurants, and cafés. Guests can open the menu from a QR code, while the business manages its menu through a dedicated admin CMS.",
      challenge:
        "Printed menus take time to update. Hospitality businesses need a simpler way to keep their menu accessible and current.",
      solution:
        "A mobile-friendly digital menu connected to an admin CMS, giving guests quick access and staff a central place to manage content.",
      technologies: ["React.js", "Node.js", "REST APIs", "MySQL"],
      features: [
        "QR-based menu access",
        "Menu content management",
        "Mobile-friendly guest experience",
        "Designed for hotels, restaurants & cafés",
      ],
      liveUrl: "https://demo-hotel-qr-menu.vercel.app/",
      githubUrl: "",
      image: "",
      accent: "sand",
      featured: true,
      published: true,
    },
    {
      id: "f3ca97e5-0f2a-4e65-bccf-34683222de62",
      slug: "student-pc-registration",
      title: "Student PC Registration",
      category: "Web application",
      summary:
        "A digital approach to registering and finding student computers on campus.",
      description:
        "A React application for student PC registration in colleges and universities, replacing manual registration and searching with a digital workflow.",
      challenge:
        "Manual computer registration makes records slow to find and manage.",
      solution:
        "A focused React interface for registering student computers and finding their records.",
      technologies: ["React.js", "JavaScript", "CSS"],
      features: ["Digital registration", "Student computer records"],
      liveUrl: "https://pc-registration.vercel.app/",
      githubUrl: "",
      image: "/Student-Pc.webp",
      accent: "blue",
      featured: false,
      published: true,
    },
    {
      id: "8b41befb-27d0-4b86-ae65-913a1e673558",
      slug: "creative-task-organizer",
      title: "Creative Task Organizer",
      category: "Web application",
      summary: "A small, playful task manager for organizing everyday to-dos.",
      description:
        "An interactive task organizer built with React and Vite, exploring a friendly interface for everyday task management.",
      challenge:
        "Make everyday task organization approachable and easy to use.",
      solution:
        "A focused, interactive React application with a playful visual style.",
      technologies: ["React.js", "JavaScript", "CSS"],
      features: ["Interactive task organization", "Responsive React interface"],
      liveUrl:
        "https://react-to-do-list-lhtwc1wpl-yohannes-amsalus-projects.vercel.app/",
      githubUrl: "",
      image: "/Todo-List.webp",
      accent: "sand",
      featured: false,
      published: true,
    },
  ],
};
