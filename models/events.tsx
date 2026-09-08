/** @format */
import { GroupInfo } from "./groups";

export type RECURRENCE = "daily" | "weekly" | "monthly";
export type EVENT_STATUS = "confirmed" | "cancelled";
export type RSPV_STATUS = "pending" | "confirmed" | "declined" | "maybe";
export type EventInfo = {
  id: number;
  name: string;
  desc?: string;
  location: string;
  recurring?: boolean;
  recurrence_rule?: RECURRENCE;
  date: Date;
  end_date?: Date;
  group_id: GroupInfo;
  start_time: string;
  end_time: string;
  status?: EVENT_STATUS;
  group: GroupInfo;
  user_rspv_status: RSPV_STATUS;
};

export type NewEvent = {
  name: string;
  desc?: string;
  location: string;
  recurring?: boolean;
  recurrence_rule?: RECURRENCE;
  date: Date;
  end_date?: Date;
  group_id?: number;
  start_time: string;
  end_time: string;
  status?: EVENT_STATUS;
};

export type UpdateEventRspv = {
  event_id: number;
  status: RSPV_STATUS;
  user_id: number;
};
