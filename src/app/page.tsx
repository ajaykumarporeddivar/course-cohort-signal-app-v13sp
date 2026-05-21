import Link from 'next/link';
import { Inter } from 'next/font/google';
import {
  UploadCloud,
  LayoutDashboard,
  FileText,
  Lock,
  ArrowRight,
  Star,
  CheckCircle,
} from 'lucide-react';

const inter = Inter({ subsets: ['latin'] });

export const metadata = {
  title: 'Course Cohort Signal — Optimize learner retention, identify risks, and generate reports',
  description: 'Course Cohort Signal is a micro-SaaS product designed for cohort course operators to combat rising acquisition costs by optimizing learner retention. It provides a focused dashboard that transforms basic engagement data into actionable insights, helping identify stalled learners, weak lessons, and refund-risk cohorts proactively.',
};

export default function HomePage() {
  const navLinks = [
    { name: 'Features', href: '#features' },
    { name: 'Pricing', href: '#pricing' },
  ];

  const socialProofMetrics = [
    { value: '10,000+', label: 'Learners Monitored' },
    { value: '99.9%', label: 'Uptime' },
    { value: '100+', label: 'Cohorts Analyzed' },
    { value: '4.9★', label: 'Average Rating' },
  ];

  const features = [