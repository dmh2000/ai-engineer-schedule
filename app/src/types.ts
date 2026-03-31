export type SessionType =
  | "workshop"
  | "talk"
  | "keynote"
  | "track_keynote"
  | "lightning"
  | "expo_session";

export type Session = {
  title?: string;
  day: string;
  time: string;
  room: string;
  type: SessionType;
  speakers: string[];
  description?: string;
  track?: string;
};

export type SessionData = {
  conference: string;
  dates: string;
  location: string;
  website: string;
  totalSessions: number;
  sessions: Session[];
};

export type TimeSlotGroup = {
  day: string;
  timeRange: string;
  sessions: Session[];
};
