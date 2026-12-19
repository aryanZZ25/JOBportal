import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import mongoose from "mongoose";
import { Application } from "../models/application.model.js";
import { Company } from "../models/company.model.js";
import { Job } from "../models/job.model.js";
import { User } from "../models/user.model.js";
import { ensureDefaultAdmin } from "./seedAdmin.js";

dotenv.config({});

const SAMPLE_RECRUITERS = [
  {
    fullname: "Priya Nair",
    email: "recruiter1@jobportal.com",
    phoneNumber: 9811100001,
    role: "recruiter",
  },
  {
    fullname: "Rohan Deshmukh",
    email: "recruiter2@jobportal.com",
    phoneNumber: 9811100002,
    role: "recruiter",
  },
];

const SAMPLE_STUDENTS = [
  {
    fullname: "Ananya Sharma",
    email: "student1@jobportal.com",
    phoneNumber: 9822200001,
    role: "student",
    profile: {
      bio: "Frontend developer with 2 years of experience building React and TypeScript web applications.",
      skills: ["React", "JavaScript", "TypeScript", "Tailwind CSS", "REST APIs"],
    },
  },
  {
    fullname: "Karthik Verma",
    email: "student2@jobportal.com",
    phoneNumber: 9822200002,
    role: "student",
    profile: {
      bio: "Backend-focused engineer experienced with Node.js, Express, MongoDB, and PostgreSQL.",
      skills: ["Node.js", "Express", "MongoDB", "PostgreSQL", "Docker"],
    },
  },
  {
    fullname: "Meera Kulkarni",
    email: "student3@jobportal.com",
    phoneNumber: 9822200003,
    role: "student",
    profile: {
      bio: "Computer science graduate interested in full-stack development and QA automation.",
      skills: ["Python", "JavaScript", "React", "SQL", "Git"],
    },
  },
];

async function upsertUser(userInput, passwordHash) {
  let user = await User.findOne({ email: userInput.email });
  if (!user) {
    user = await User.create({
      ...userInput,
      password: passwordHash,
    });
  }
  return user;
}

async function seed() {
  const mongoUrl = process.env.MONGO_URL || "mongodb://127.0.0.1:27017/jobportal";
  await mongoose.connect(mongoUrl);
  await ensureDefaultAdmin();

  const recruiterPass = await bcrypt.hash("Recruiter@123", 10);
  const studentPass = await bcrypt.hash("Student@123", 10);

  const recruiters = [];
  for (const rec of SAMPLE_RECRUITERS) {
    recruiters.push(await upsertUser(rec, recruiterPass));
  }

  const students = [];
  for (const stu of SAMPLE_STUDENTS) {
    students.push(await upsertUser(stu, studentPass));
  }

  const companiesData = [
    {
      name: "Northstar Systems",
      location: "Bengaluru",
      website: "https://northstarsystems.example.com",
      description: "Enterprise SaaS platform building developer productivity and workflow analytics tools.",
      userId: recruiters[0]._id,
    },
    {
      name: "Meridian Cloud",
      location: "Hyderabad",
      website: "https://meridiancloud.example.com",
      description: "Cloud infrastructure and observability startup serving mid-market engineering teams.",
      userId: recruiters[0]._id,
    },
    {
      name: "Brightline FinTech",
      location: "Mumbai",
      website: "https://brightlinefintech.example.com",
      description: "Digital payments and B2B treasury automation platform for growing businesses.",
      userId: recruiters[1]._id,
    },
    {
      name: "Kestrel Health",
      location: "Pune",
      website: "https://kestrelhealth.example.com",
      description: "Healthcare scheduling and electronic records software for clinics and diagnostic centers.",
      userId: recruiters[1]._id,
    },
  ];

  const companiesByName = {};
  for (const item of companiesData) {
    let company = await Company.findOne({ name: item.name });
    if (!company) {
      company = await Company.create(item);
    }
    companiesByName[item.name] = company;
  }

  const jobsData = [
    {
      title: "Frontend Engineer (React)",
      description: "Build and maintain accessible web interfaces for our core analytics dashboard. Collaborate with product designers and backend engineers to ship fast, reliable features.",
      requirements: ["React", "JavaScript", "HTML/CSS", "REST APIs", "Git"],
      experienceLevel: 2,
      salary: 95000,
      location: "Bengaluru",
      jobType: "Full-time",
      position: "2 openings",
      companyName: "Northstar Systems",
      created_by: recruiters[0]._id,
    },
    {
      title: "Backend Node.js Developer",
      description: "Design and optimize REST APIs, database schemas, and background job queues in Node.js and MongoDB.",
      requirements: ["Node.js", "Express", "MongoDB", "Redis", "Unit Testing"],
      experienceLevel: 3,
      salary: 115000,
      location: "Bengaluru",
      jobType: "Full-time",
      position: "1 opening",
      companyName: "Northstar Systems",
      created_by: recruiters[0]._id,
    },
    {
      title: "Product Design Intern",
      description: "Work alongside senior product designers to create wireframes, component specs, and usability test prototypes.",
      requirements: ["Figma", "Wireframing", "Design Systems", "User Research"],
      experienceLevel: 0,
      salary: 35000,
      location: "Remote",
      jobType: "Internship",
      position: "2 openings",
      companyName: "Northstar Systems",
      created_by: recruiters[0]._id,
    },
    {
      title: "Senior Platform Engineer",
      description: "Own CI/CD pipelines, Kubernetes clusters, and internal developer tooling across multi-region cloud environments.",
      requirements: ["Kubernetes", "Docker", "Terraform", "AWS", "Linux"],
      experienceLevel: 5,
      salary: 155000,
      location: "Hyderabad",
      jobType: "Full-time",
      position: "1 opening",
      companyName: "Meridian Cloud",
      created_by: recruiters[0]._id,
    },
    {
      title: "Technical Support Engineer",
      description: "Troubleshoot customer API integrations, reproduce reported bugs, and author clear knowledge-base documentation.",
      requirements: ["REST APIs", "SQL", "Linux", "Technical Writing"],
      experienceLevel: 1,
      salary: 65000,
      location: "Hyderabad",
      jobType: "Full-time",
      position: "3 openings",
      companyName: "Meridian Cloud",
      created_by: recruiters[0]._id,
    },
    {
      title: "Site Reliability Consultant",
      description: "Short-term engagement to audit alerting rules, incident runbooks, and service-level objectives.",
      requirements: ["Prometheus", "Grafana", "Kubernetes", "Incident Management"],
      experienceLevel: 4,
      salary: 120000,
      location: "Remote",
      jobType: "Contract",
      position: "1 opening",
      companyName: "Meridian Cloud",
      created_by: recruiters[0]._id,
    },
    {
      title: "Full Stack JavaScript Developer",
      description: "Deliver end-to-end merchant onboarding and payout reconciliation modules using React and Node.js.",
      requirements: ["React", "Node.js", "PostgreSQL", "TypeScript"],
      experienceLevel: 3,
      salary: 125000,
      location: "Mumbai",
      jobType: "Full-time",
      position: "2 openings",
      companyName: "Brightline FinTech",
      created_by: recruiters[1]._id,
    },
    {
      title: "QA Automation Engineer",
      description: "Write and maintain end-to-end browser and API regression suites to safeguard payment release quality.",
      requirements: ["Playwright", "JavaScript", "Postman", "CI/CD"],
      experienceLevel: 2,
      salary: 80000,
      location: "Mumbai",
      jobType: "Full-time",
      position: "2 openings",
      companyName: "Brightline FinTech",
      created_by: recruiters[1]._id,
    },
    {
      title: "Data Analyst (Part-time)",
      description: "Analyze transaction settlement metrics and build weekly operational reports for finance stakeholders.",
      requirements: ["SQL", "Python", "Excel", "Data Visualization"],
      experienceLevel: 1,
      salary: 48000,
      location: "Remote",
      jobType: "Part-time",
      position: "1 opening",
      companyName: "Brightline FinTech",
      created_by: recruiters[1]._id,
    },
    {
      title: "React Native Mobile Developer",
      description: "Build patient appointment booking and teleconsultation features for iOS and Android.",
      requirements: ["React Native", "TypeScript", "REST APIs", "Mobile UI"],
      experienceLevel: 3,
      salary: 108000,
      location: "Pune",
      jobType: "Full-time",
      position: "1 opening",
      companyName: "Kestrel Health",
      created_by: recruiters[1]._id,
    },
    {
      title: "Junior Software Engineer",
      description: "Join our clinical records team to implement bug fixes, form validations, and API integrations.",
      requirements: ["JavaScript", "React", "Node.js", "Git"],
      experienceLevel: 0,
      salary: 55000,
      location: "Pune",
      jobType: "Full-time",
      position: "3 openings",
      companyName: "Kestrel Health",
      created_by: recruiters[1]._id,
    },
    {
      title: "Engineering Manager",
      description: "Lead two cross-functional product engineering squads, mentor developers, and drive delivery cadence.",
      requirements: ["People Management", "System Design", "Agile", "Web Architecture"],
      experienceLevel: 6,
      salary: 165000,
      location: "Remote",
      jobType: "Remote",
      position: "1 opening",
      companyName: "Kestrel Health",
      created_by: recruiters[1]._id,
    },
  ];

  const createdJobs = [];
  for (const item of jobsData) {
    const company = companiesByName[item.companyName];
    let job = await Job.findOne({ title: item.title, company: company._id });
    if (!job) {
      job = await Job.create({
        title: item.title,
        description: item.description,
        requirements: item.requirements,
        experienceLevel: item.experienceLevel,
        salary: item.salary,
        location: item.location,
        jobType: item.jobType,
        position: item.position,
        company: company._id,
        created_by: item.created_by,
      });
    }
    createdJobs.push(job);
  }

  const applicationsData = [
    { jobIndex: 0, studentIndex: 0, status: "Pending" },
    { jobIndex: 6, studentIndex: 0, status: "Accepted" },
    { jobIndex: 10, studentIndex: 0, status: "Rejected" },
    { jobIndex: 1, studentIndex: 1, status: "Accepted" },
    { jobIndex: 3, studentIndex: 1, status: "Pending" },
    { jobIndex: 7, studentIndex: 2, status: "Pending" },
    { jobIndex: 10, studentIndex: 2, status: "Pending" },
  ];

  for (const item of applicationsData) {
    const job = createdJobs[item.jobIndex];
    const student = students[item.studentIndex];
    if (!job || !student) continue;

    let app = await Application.findOne({ job: job._id, applicant: student._id });
    if (!app) {
      app = await Application.create({
        job: job._id,
        applicant: student._id,
        status: item.status,
      });
      await Job.findByIdAndUpdate(job._id, {
        $addToSet: { applications: app._id },
      });
    }
  }

  const summary = {
    users: await User.countDocuments(),
    companies: await Company.countDocuments(),
    jobs: await Job.countDocuments(),
    applications: await Application.countDocuments(),
  };

  console.log("Sample data seeded successfully:", summary);
  await mongoose.disconnect();
}

seed().catch(async (err) => {
  console.error("Seed failed:", err);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
