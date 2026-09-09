import { EventInfo } from "@/models/events";
import { Sparkles } from "lucide-react";

export function EventsView({
  event,
  index,
  selectedIndex,
  setSelectedIndexAction,
  onClickAction,
}: {
  event: EventInfo;
  index: number;
  selectedIndex: number | null;
  setSelectedIndexAction: (selectedIndex: number | null) => void;
  onClickAction: (event: EventInfo) => void;
 
}) {
    const formattedDate = event.date
    ? new Date(event.date).toLocaleDateString()
    : "N/A";
  return (
    <div className="flex border border-black px-4 py-4 rounded-md flex-col">
      <div className="flex flex-row justify-between gap-2">
        <div className="font-bold text-xl">{event.name}</div>
        <div onClick={()=>{onClickAction(event);}}
        className='flex flex-row gap-2 items-center border border-black hover:border-yellow-500 hover:text-yellow-500 cursor-pointer hover:bg-yellow-50 px-2 py-1 rounded-md'><Sparkles size={20}/><div>Suggest</div></div>
          
      </div>

      <div className="flex flex-col mt-2">
        <div className="underline mb-2">Event information</div>{" "}
        <div className="flex flex-row gap-8 w-full ">
          <div className="">Date: {formattedDate}</div>
          <div className="">Group Name: {event.group.name}</div>
        </div>
      </div>
      
    </div>
  );
}