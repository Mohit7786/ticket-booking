export type Priority = 'Low' | 'Medium' | 'High';
export type Status = 'Open' | 'Closed';
export type FilterStatus = 'All' | 'Open' | 'Closed';

export interface Ticket {
  id: number;
  title: string;
  priority: Priority;
  status: Status;
  createdAt: string; // ISO string from the API
}

export interface CreateTicketPayload {
  title: string;
  priority: Priority;
}

export interface UpdateTicketPayload {
  title?: string;
  priority?: Priority;
  status?: Status;
}
