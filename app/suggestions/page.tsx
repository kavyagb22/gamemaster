/** @format */
"use client";

import { LoadingSpinner, SelectOptions } from "@/comp/common";
import Sidemenu from "@/comp/sidemenu";
import { apiGet } from "@/helpers/api";
import { EventsResponse } from "@/models/response";
import { EventInfo } from "@/models/events";
import { useAuth } from "@/providers/authContext";
import { Loader2, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { EventsView } from "@/comp/suggestions/common";

export default function SuggestionsPage() {
  const { user, setUser, loading } = useAuth();
  const router = useRouter();
  const [events, setEvents] = useState<EventInfo[]>([]);

  const [selectedIndex, setSelectedIndex] = useState<null | number>(null);
  const [eventType, setEventType] = useState<"past" | "future">("future");

  const getEvents = async () => {
    try {
      const response = await apiGet<{ status: string; data: EventsResponse }>(
        "/events/get",
      );
      console.log("response: ", response);
      setEvents(response.data.events);
    } catch (err: any) {
      toast.error(err.message);
    }
  };
  useEffect(() => {
    if (!user) return;
    getEvents();
  }, [user]);

  useEffect(() => {
    if (!loading && !user) {
      router.push("/signin");
    }
  }, [user, loading, router]);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const selectedEvents = events.filter((event) => {
    const eventDate = new Date(event.date);
    eventDate.setHours(0, 0, 0, 0);

    return eventType === "future" ? eventDate >= today : eventDate < today;
  });

  const handleCloseModal = () => {};

  const handleSuggestClick = (event: EventInfo) => {
    console.log("Suggest clicked for event: ", event);
  };

  if (loading || !user) {
    return <LoadingSpinner />;
  }

  return (
    <div className="bg-white w-full h-screen text-black flex flex-row overflow-hidden">
      <div className="w-[200px] border-r border-black h-screen flex-shrink-0">
        <Sidemenu />
      </div>

      <div className="flex flex-col py-4 px-8 w-full h-screen overflow-hidden">
        <div className="flex flex-row justify-between items-center flex-shrink-0">
          <div></div>
          <div className="flex flex-row gap-2">
            <button
              type="button"
              //   onClick={() => setCreateModal(!createModal)}
              className="px-2 py-1 rounded-md border-3 border-black flex flex-row items-center gap-2 cursor-pointer font-bold"
            >
              <Plus />
              Generate suggestion
            </button>
          </div>
        </div>
        <div className="flex flex-row items-center gap-4">
          <div
            onClick={() => setEventType("future")}
            className={`cursor-pointer min-w-[100px] text-center px-2 py-2 rounded-md ${eventType === "future" ? "border border-blue-500 text-blue-500 bg-blue-100" : "border border-black"}`}
          >
            Future
          </div>
          <div
            onClick={() => setEventType("past")}
            className={`cursor-pointer min-w-[100px] text-center px-2 py-2 rounded-md ${eventType === "past" ? "border border-blue-500 text-blue-500 bg-blue-100" : "border border-black"}`}
          >
            Past
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-2 flex-shrink-0">
          <div className="flex-1 min-h-0 overflow-y-auto pr-2 pb-6">
            <div className="grid grid-cols-2 gap-4">
              {" "}
              {selectedEvents.map((event, index) => (
                <div key={index}>
                  <EventsView
                    event={event}
                    index={index}
                    selectedIndex={selectedIndex}
                    setSelectedIndexAction={setSelectedIndex}
                    onClickAction={handleSuggestClick}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      {/* {createModal && (
       
      )} */}
    </div>
  );
}
