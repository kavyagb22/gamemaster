/** @format */
"use client";

import { Calendar } from "@/components/ui/calendar";
import { EventInfo, RSPV_STATUS, UpdateEventRspv } from "@/models/events";
import { DeleteIcon, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { DeleteModal } from "../common";
import { toast } from "react-toastify";
import { apiPost } from "@/helpers/api";

const toDate = (val: string | Date): Date | null => {
  const d = new Date(val);
  return isNaN(d.getTime()) ? null : d;
};

const statusArray: { value: RSPV_STATUS; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "declined", label: "Declined" },
  { value: "maybe", label: "Maybe" },
];
function RspvLabel({
  status,
  setSelectedStatusAction,
  eventId,
  userId,
  changeStatus,
  setChangeStatusAction,
}: {
  status: RSPV_STATUS;
  setSelectedStatusAction: (selectedStatus: UpdateEventRspv | null) => void;
  eventId: number;
  userId: number;
  changeStatus: boolean;
  setChangeStatusAction: (changeStatus: boolean) => void;
}) {
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const handleStatusClick = () => {
    setChangeStatusAction(!changeStatus);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setChangeStatusAction(false);
      }
    };

    if (changeStatus) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [changeStatus]);
  return (
    <div className="relative flex" ref={dropdownRef}>
      <div
        className={`rounded-lg px-2 cursor-pointer
        border ${
          status === "pending"
            ? "border-gray-500 bg-gray-100 text-gray-500"
            : status === "confirmed"
              ? "border-green-500 bg-green-100 text-green-500"
              : status === "declined"
                ? "border-red-500 bg-red-100 text-red-500"
                : "border-yellow-500 bg-yellow-100 text-yellow-500"
        }`}
        onClick={() => handleStatusClick()}
      >
        {status}
      </div>{" "}
      {changeStatus && (
        <div className="bg-white rounded-md border border-black absolute top-8 right-0 flex flex-col p-2">
          {statusArray.map((item, index) => (
            <div key={index}>
              {" "}
              {item.value !== status && (
                <div
                  key={index}
                  className={`cursor-pointer px-2 rounded-md py-1
                ${
                  item.value === "pending"
                    ? "hover:bg-gray-100 hover:ext-gray-500"
                    : item.value === "confirmed"
                      ? " hover:bg-green-100 hover:text-green-500"
                      : item.value === "declined"
                        ? "hover:bg-red-100 hover:text-red-500"
                        : "hover:bg-yellow-100 hover:text-yellow-500"
                }`}
                  onClick={() =>
                    setSelectedStatusAction({
                      status: item.value,
                      event_id: eventId,
                      user_id: userId,
                    })
                  }
                >
                  {item.label}
                </div>
              )}
              {index < statusArray.length - 1 && <hr />}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function CalendarView({
  events,
  userId,
  onUpdateEventAction,
}: {
  events: EventInfo[];
  userId: number;
  onUpdateEventAction: () => void;
}) {
  const [month, setMonth] = useState<Date>(new Date());
  const [selectedEvents, setSelectedEvents] = useState<EventInfo[] | null>(
    null,
  );
  const [selectedStatus, setSelectedStatus] = useState<UpdateEventRspv | null>(
    null,
  );
  const [loadChangeRspv, setLoadChangeRspv] = useState<boolean>(false);
  const [selectedDay, setSelectedDay] = useState<Date | null>(null);
  const [changeStatus, setChangeStatus] = useState<boolean>(false);

  const eventDates: Date[] = events
    .map((e) => toDate(e.date))
    .filter((d): d is Date => d !== null);

  const isSameDay = (d1: Date, d2: Date): boolean => {
    return (
      d1.getFullYear() === d2.getFullYear() &&
      d1.getMonth() === d2.getMonth() &&
      d1.getDate() === d2.getDate()
    );
  };

  const handleDayClick = (day: Date) => {
    setSelectedDay(day);
    const eventsForSelectedDay = events.filter((e) => {
      const eventDate = new Date(e.date);
      return !isNaN(eventDate.getTime()) && isSameDay(eventDate, day);
    });
    setSelectedEvents(eventsForSelectedDay);
  };

  useEffect(() => {
    if (selectedDay) {
      const updatedEvents = events.filter((e) => {
        const eventDate = new Date(e.date);
        return !isNaN(eventDate.getTime()) && isSameDay(eventDate, selectedDay);
      });
      setSelectedEvents(updatedEvents);
    }
  }, [events]);

  const handleCloseStatusModal = () => {
    setSelectedStatus(null);
  };

  const handleChangeRspv = async () => {
    setLoadChangeRspv(true);
    if (!selectedStatus) {
      setLoadChangeRspv(false);
      toast.error("Status is not selected!");
      setSelectedStatus(null);
      return;
    }
    try {
      const response = await apiPost<{
        status: string;
        message: string;
        data: UpdateEventRspv;
      }>("/events/update-rspv", {
        status: selectedStatus?.status,
        event_id: selectedStatus?.event_id,
        user_id: selectedStatus?.user_id,
      });
      toast.success(response.message);
      setChangeStatus(false);
      setLoadChangeRspv(false);
      setSelectedStatus(null);
      onUpdateEventAction();
    } catch (err: any) {
      console.error(err);
      toast.error(err.message);
    }
  };

  return (
    <div className="grid grid-cols-2 gap-8">
      <div className="flex flex-col gap-4 w-full">
        <div className="p-4 border rounded-xl shadow-sm ">
          <Calendar
            mode="single"
            month={month}
            onMonthChange={setMonth}
            onDayClick={handleDayClick}
            modifiers={{
              hasEvent: eventDates,
            }}
            modifiersClassNames={{
              hasEvent:
                "font-bold text-green-500 underline decoration-2 underline-offset-4",
            }}
            className="rounded-md w-full [&_[data-selected-single=true]]:!bg-black [&_[data-selected-single=true]]:!text-white [&_[data-selected-single=true]]:!ring-0 [&_[data-selected-single=true]]:!outline-none [&_button]:focus-visible:!ring-0 [&_button]:focus-visible:!outline-none"
            classNames={{
              today:
                "bg-gray-200  font-bold dark:bg-amber-950 dark:text-amber-200",
            }}
          />
        </div>
      </div>
      {selectedEvents && (
        <div className="flex flex-col gap-8 h-full overflow-y-auto">
          {selectedEvents.map((event, index) => (
            <div
              className="flex border border-black px-4 py-4 rounded-md flex-col"
              key={index}
            >
              <div className="flex flex-row justify-between gap-2">
                <div className="font-bold text-xl">{event.name}</div>
                <RspvLabel
                  status={event.user_rspv_status}
                  setSelectedStatusAction={setSelectedStatus}
                  eventId={event.id}
                  userId={userId}
                  changeStatus={changeStatus}
                  setChangeStatusAction={setChangeStatus}
                />
              </div>

              <div className="flex flex-col mt-2">
                <div className="underline mb-2">Event information</div>{" "}
                <div className="flex flex-row gap-8 w-full ">
                  {event.desc && (
                    <div className="">Description: {event.desc}</div>
                  )}
                  <div className="">Location: {event.location}</div>
                </div>
                <div className="flex flex-row gap-8 w-full ">
                  <div className="">Start time: {event.start_time}</div>
                  <div className="">End time: {event.end_time}</div>
                </div>
              </div>
              <div className="flex flex-col mt-2">
                <div className="underline mb-2">Group information</div>{" "}
                <div className="flex flex-row gap-8 w-full ">
                  <div className="">Name: {event.group.name}</div>
                </div>
                <div className="flex flex-row gap-8 w-full ">
                  <div className="">Host: {event.group.host}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      {selectedStatus !== null && (
        <DeleteModal
          title="Are you sure you want to change your RSPV Status?"
          setCloseModalAction={handleCloseStatusModal}
          deleteAction={handleChangeRspv}
          loadDelete={loadChangeRspv}
        />
      )}
    </div>
  );
}
