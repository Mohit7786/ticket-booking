export type Priority = 'Low' | 'Medium' | 'High';
export type Status = 'Open' | 'Closed';

export interface CreateTicketBody {
  title: string;
  priority: Priority;
}

export interface UpdateTicketBody {
  title?: string;
  priority?: Priority;
  status?: Status;
}

export interface TicketStatsRow {
  priority: string;
  open_count: number;
}
