export type ApplicationStatus =
  | 'Wishlist'
  | 'Applied'
  | 'Interview'
  | 'Offer'
  | 'Rejected';

export interface JobApplication {
  id: number;
  company: string;
  position: string;
  url: string | null;
  status: ApplicationStatus;
  notes: string | null;
  appliedAt: string | null;
  followUpAt: string | null;
  createdAt: string;
}

export type ApplicationInput = Omit<JobApplication, 'id' | 'createdAt'>;