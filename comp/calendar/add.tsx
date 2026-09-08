/** @format */
"use client";

import {
  CheckBox,
  Dropdown,
  InputBox,
  SelectOptions,
  SubmitButton,
} from "@/comp/common";
import { apiGet, apiPost, apiPut } from "@/helpers/api";
import { EventInfo, NewEvent } from "@/models/events";
import { GameInfo, GameType, NewGame } from "@/models/games";
import { GroupInfo } from "@/models/groups";
import { GroupsResponse } from "@/models/response";
import { User } from "@/models/user";
import { Trash, X, Star, Zap } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";

const formatDateForInput = (value: Date | string | undefined): string => {
  if (!value) return "";
  if (typeof value === "string") return value.split("T")[0];
  if (value instanceof Date && !isNaN(value.getTime())) {
    const y = value.getFullYear();
    const m = String(value.getMonth() + 1).padStart(2, "0");
    const d = String(value.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }
  return "";
};

const toDateString = (val: Date | string | undefined): string => {
  if (!val) return "";
  if (typeof val === "string") return val.split("T")[0];
  if (val instanceof Date && !isNaN(val.getTime())) {
    return val.toISOString().split("T")[0];
  }
  return "";
};

const recurrence_options: SelectOptions[] = [
  { label: "Daily", value: "daily" },
  { label: "Weekly", value: "weekly" },
  { label: "Monthly", value: "monthly" },
];

const status_options: SelectOptions[] = [
  { label: "Confirmed", value: "confirmed" },
  { label: "Cancelled", value: "cancelled" },
];

export default function CreateEventsModal({
  user,
  openModal,
  setOpenModalAction,
  onCreateEventAction,
  eventInfo = null,
  groupOptions,
}: {
  user: User;
  openModal: boolean;
  setOpenModalAction: (openModal: boolean) => void;
  onCreateEventAction: () => void;
  eventInfo?: EventInfo | null;
  groupOptions: SelectOptions[];
}) {
  const [form, setForm] = useState<NewEvent>({
    name: eventInfo ? eventInfo.name : "",
    desc: eventInfo ? eventInfo.desc : undefined,
    location: eventInfo ? eventInfo.location : "",
    recurring: eventInfo ? eventInfo.recurring : undefined,
    recurrence_rule: eventInfo ? eventInfo.recurrence_rule : undefined,
    date: eventInfo ? eventInfo.date : new Date(),
    end_date: eventInfo ? eventInfo.end_date : undefined,
    group_id: eventInfo ? eventInfo.group_id.id : undefined,
    start_time: eventInfo ? eventInfo.start_time : "",
    end_time: eventInfo ? eventInfo.end_time : "",
    status: eventInfo ? eventInfo.status : undefined,
  });
  const [loadingButton, setLoadingButton] = useState<boolean>(false);

  const [error, setError] = useState({
    end_date: "",
    start_time: "",
    end_time: "",
  });

  useEffect(() => {
    const startDateStr = toDateString(form.date);
    const endDateStr = toDateString(form.end_date);
    let endDateError = "";
    let timeError = "";
    console.log("dates: ", startDateStr, endDateStr);

    if (endDateStr && startDateStr && endDateStr < startDateStr) {
      endDateError = "End date needs to be after start date";
    }
    if (
      endDateStr &&
      startDateStr &&
      endDateStr === startDateStr &&
      form.start_time &&
      form.end_time &&
      form.end_time <= form.start_time
    ) {
      timeError = "End time must be after start time on the same day";
    }

    setError({
      end_date: endDateError,
      start_time: "",
      end_time: timeError,
    });
  }, [form.end_date, form.start_time, form.date, form.end_time]);

  useEffect(() => {
    if (eventInfo) {
      setForm({
        name: eventInfo.name,
        desc: eventInfo.desc,
        location: eventInfo.location,
        recurring: eventInfo.recurring,
        recurrence_rule: eventInfo.recurrence_rule,
        date: eventInfo.date,
        end_date: eventInfo.end_date,
        group_id: eventInfo.group_id.id,
        start_time: eventInfo.start_time,
        end_time: eventInfo.end_time,
        status: eventInfo.status,
      });
    }
  }, [eventInfo]);

  const submitEvent = async () => {
    setLoadingButton(true);
    if (
      form.name === "" ||
      form.location === "" ||
      form.start_time === null ||
      form.end_time === null
    ) {
      toast.error("Required fields are left empty");
      setLoadingButton(false);
      return;
    }
    if (form.recurring && form.recurrence_rule === undefined) {
      toast.error("Please select recurrence rule");
      setLoadingButton(false);
      return;
    }
    if (!form.group_id) {
      toast.error("Group needs to be selected");
      setLoadingButton(false);
      return;
    }
    console.log("form: ", form);
    try {
      const response = await apiPost<{
        status: string;
        message: string;
        data: EventInfo;
      }>("/events/create", {
        name: form.name,
        desc: form.desc ? form.desc : null,
        location: form.location,
        recurring: form.recurring ? form.recurring : false,
        recurrence_rule: form.recurrence_rule ? form.recurrence_rule : null,
        date: formatDateForInput(form.date),
        end_date: form.end_date ? formatDateForInput(form.end_date) : null,
        group_id: Number(form.group_id),
        start_time: form.start_time,
        end_time: form.end_time,
        status: form.status ? form.status : null,
      });
      setOpenModalAction(false);
      toast.success(response.message);
      onCreateEventAction();
      setLoadingButton(false);
    } catch (err: any) {
      console.error(err);
      toast.error(err.message);
    } finally {
      setLoadingButton(false);
    }
  };

  return (
    <div className="fixed top-0 left-0 w-full h-full bg-gray-800/75 flex items-center justify-center z-20">
      <div className="flex bg-white flex-col gap-4 p-4 md:w-[500px] xs:w-[300px] max-h-[600px] overflow-y-auto rounded-md">
        <div className="flex flex-row justify-between items-center mb-2">
          <div />
          <div className="font-bold text-lg">
            {eventInfo ? "Edit event" : "Add event"}
          </div>
          <X
            onClick={() => setOpenModalAction(false)}
            className="cursor-pointer"
          />
        </div>
        <InputBox
          title="Event game"
          value={form.name}
          handleChangeAction={(e) => setForm({ ...form, name: e })}
          required
        />
        <InputBox
          title="Event description"
          value={form.desc}
          handleChangeAction={(e) => setForm({ ...form, desc: e })}
        />
        <div className="flex flex-col">
          {" "}
          <InputBox
            title="Event location"
            value={form.location}
            handleChangeAction={(e) => setForm({ ...form, location: e })}
            required
          />
          <div className="text-sm text-gray-400">
            Dropdown for actual locations will be added
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 items-start">
          <CheckBox
            title="Recurring event?"
            checked={form.recurring ? form.recurring : false}
            handleChangeAction={(e) => setForm({ ...form, recurring: e })}
          />
          <Dropdown
            title="Recurrence frequency"
            value={form.recurrence_rule}
            handleChangeAction={(e) => setForm({ ...form, recurrence_rule: e })}
            placeholder="Select a frequency"
            options={recurrence_options}
          />
        </div>

        <div className="grid grid-cols-2 gap-2 items-start">
          <div className="mt-[-4px]">
            <InputBox
              title="Date/Start date"
              value={formatDateForInput(form.date)}
              handleChangeAction={(e) =>
                setForm({
                  ...form,
                  date: e ? new Date(`${e}T00:00:00`) : new Date(),
                })
              }
              required
              type="date"
              error={""}
            />
          </div>

          <InputBox
            title="End Date"
            value={formatDateForInput(form.end_date)}
            handleChangeAction={(e) =>
              setForm({
                ...form,
                end_date: e ? new Date(`${e}T00:00:00`) : undefined,
              })
            }
            type="date"
            error={error.end_date}
          />
        </div>
        <div className="flex flex-col">
          {" "}
          <div className="grid grid-cols-2 gap-2 items-start">
            <InputBox
              title="Start time"
              value={form.start_time}
              handleChangeAction={(e) => setForm({ ...form, start_time: e })}
              required
              type="time"
            />
            <InputBox
              title="End time"
              value={form.end_time}
              handleChangeAction={(e) => setForm({ ...form, end_time: e })}
              type="time"
              required
            />
          </div>
          <div className="text-sm text-red-600">{error.end_time}</div>
        </div>
        {/* <Dropdown
          title="Status"
          value={form.status}
          handleChangeAction={(e) => setForm({ ...form, status: e })}
          placeholder="Select a status"
          options={status_options}
        /> */}

        <Dropdown
          title="Group"
          value={form.group_id}
          handleChangeAction={(e) => setForm({ ...form, group_id: e })}
          placeholder="Select a group"
          options={groupOptions}
          required
        />

        <SubmitButton
          title={eventInfo ? "Update event" : "Add event"}
          handleSubmitAction={() => submitEvent()}
          loading={loadingButton}
        />
      </div>
    </div>
  );
}
