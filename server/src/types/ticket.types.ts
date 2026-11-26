export type Priority = 'Low' | 'Medium' | 'High';
export type Status = 'Open' | 'Closed';

export interface CreateTicketBody {
  title: string;
  priority: Priority;
}

export interface TicketStatsRow {
  priority: string;
  open_count: number;
}
