export const education = [
  ['2024 — 2028', 'KL University', 'B.Tech in Computer Science and Engineering', '9.07 / 10 CGPA'],
  ['2022 — 2024', 'SR Junior College', 'Intermediate in MPC', '86.9%'],
  ['2021 — 2022', 'Pendekanti E.M High School', 'Class 10', '70.1%'],
]

export const skills = [
  ['Languages', 'Java, Python, C'],
  ['Web', 'HTML, CSS, JavaScript, React'],
  ['Backend & data', 'Spring Boot, SQL, MySQL, PostgreSQL'],
  ['Tools', 'Git, GitHub, VS Code, Postman'],
  ['Foundations', 'Data structures, OOP, DBMS, operating systems'],
]

export const projects = [
  {
    slug: 'emergency-response',
    name: 'Emergency response',
    title: 'Emergency Incident Response & Rescue Resource Allocation System',
    problem: 'An incident record answers only part of a rescue team’s question. The team also needs to know which resources can be assigned to the incident. How can a web application bring those two tasks together?',
    flow: ['Incident reporting', 'API gateway', 'Spring Boot services', 'PostgreSQL'],
    technology: 'I used Java and Spring Boot for the backend, REST APIs for communication and PostgreSQL for storage. Eureka handles service discovery.',
    type: 'Web application',
    description: 'I built a system to track emergency incidents and allocate rescue resources. I wrote REST APIs for the Spring Boot microservices and used PostgreSQL to store incident data.',
    detail: 'An API gateway routes requests to the services. Eureka lets the services find one another.',
    tools: 'Java / Spring Boot / PostgreSQL',
  },
  {
    slug: 'tribal-handicrafts',
    name: 'Tribal handicrafts',
    title: 'Tribal Handicrafts E-Commerce Web Application',
    problem: 'How could customers discover tribal artisans’ work and buy a piece in the same place? I explored a storefront that would connect product discovery, ordering and payment.',
    flow: ['Browse crafts', 'Add to cart', 'Place an order', 'Pay online'],
    technology: 'This project is at the concept stage. I mapped the product catalog, cart, order and payment requirements. The implementation stack is still open.',
    type: 'E-commerce concept',
    description: 'I designed a marketplace concept where customers could discover and buy handcrafted goods from tribal artisans.',
    detail: 'I planned separate workflows for administrators, managers and customers, covering product listings, shopping carts, orders and online payments.',
    tools: 'Catalog / Cart / Orders',
  },
]

export const certificates = [
  ['AWS Certified Cloud Practitioner', 'Amazon Web Services', '20 Jun 2026'],
  ['Oracle Cloud Infrastructure 2025 Certified Architect Associate', 'Oracle University', '31 Oct 2025'],
]

export const profiles = [
  ['GitHub', 'Umesh2400030370', 'https://github.com/Umesh2400030370'],
  ['LeetCode', 'kl_umesh', 'https://leetcode.com/u/kl_umesh/'],
  ['CodeChef', 'kl_umesh', 'https://www.codechef.com/users/kl_umesh'],
  ['HackerRank', 'kl2400030370', 'https://www.hackerrank.com/profile/kl2400030370'],
  ['Smart Interviews', 'vadiselaumesh', 'https://smartinterviews.in/profile/vadiselaumesh'],
]
