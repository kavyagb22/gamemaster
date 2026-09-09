/** @format */
"use client";

import CreateEventsModal from "@/comp/calendar/add";
import { CalendarView } from "@/comp/calendar/common";
import { LoadingSpinner, SelectOptions } from "@/comp/common";
import Sidemenu from "@/comp/sidemenu";
import { apiGet } from "@/helpers/api";
import { EventInfo } from "@/models/events";
import { EventsResponse, GroupsResponse } from "@/models/response";
import { User } from "@/models/user";
import { useAuth } from "@/providers/authContext";
import { Loader2, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";

export default function CalendarPage() {
  const { user, setUser, loading } = useAuth();
  const router = useRouter();
  const [createModal, setCreateModal] = useState<boolean>(false);
  const [updateEvent, setUpdateEvent] = useState<EventInfo | null>(null);
  const [groupOptions, setGroupOptions] = useState<SelectOptions[]>([]);
  const [eventInfo, setEventInfo] = useState<EventInfo[]>([]);
  const getHostGroup = async () => {
    try {
      const response = await apiGet<{ status: string; data: GroupsResponse }>(
        "/groups/host",
      );
      const hostGroups: SelectOptions[] = [];
      response.data.groups.map((group, index) => {
        hostGroups.push({
          label: group.name,
          value: group.id,
        });
      });
      setGroupOptions(hostGroups);
    } catch (err: any) {
      toast.error(err.message);
    }
  };

   const getEvents = async () => {
    try {
      const response = await apiGet<{ status: string; data: EventsResponse }>(
        "/events/get",
      );
      console.log("response: ", response);
      setEventInfo(response.data.events);
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  useEffect(() => {
    if (!user) return;
    getHostGroup();
    getEvents();
  }, [user]);

  useEffect(() => {
    if (!loading && !user) {
      router.push("/signin");
    }
  }, [user, loading, router]);

 

  if (loading || !user) {
    return <LoadingSpinner />;
  }

  const handleCloseModal = () => {
    setCreateModal(false);
    setUpdateEvent(null);
  };

  const fetchEvents = async () => {};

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
              onClick={() => setCreateModal(!createModal)}
              className="px-2 py-1 rounded-md border-3 border-black flex flex-row items-center gap-2 cursor-pointer font-bold"
            >
              <Plus />
              Create event
            </button>
          </div>
        </div>
        <div className="text-sm text-gray-400">
          Only show one line even for multiple events. Will add multiple lines
          in the future.
        </div>
        <div className="mt-6 flex-1 min-h-0 overflow-y-auto pr-2 pb-6">
          <div className="">
            <CalendarView
              events={eventInfo}
              userId={user.id}
              onUpdateEventAction={getEvents}
            />
          </div>
        </div>
      </div>
      {createModal && (
        <CreateEventsModal
          user={user}
          openModal={createModal}
          setOpenModalAction={handleCloseModal}
          onCreateEventAction={fetchEvents}
          eventInfo={updateEvent}
          groupOptions={groupOptions}
        />
      )}
    </div>
  );
}
