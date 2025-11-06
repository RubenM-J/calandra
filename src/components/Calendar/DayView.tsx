import { format, isToday, Locale, parse } from "date-fns";
import { AppointmentData } from "../../types/agenda";
import { StaffData } from "../../types/staff";
import { OpeningHoursData } from "../../types/openingHours";
import { motion } from "framer-motion";
import { enGB } from "date-fns/locale/en-GB";
import { fr } from "date-fns/locale/fr";
import { nl } from "date-fns/locale/nl";
import { useLanguage } from "../../hooks/useTranslation";
import AppointmentCard from "./AppointmentCard";
import AppointmentContextMenu from "./AppointmentContextMenu";
import AppointmentCreateModal from "./AppointmentCreateModal";
import { useEffect, useRef, useState } from "react";
import { CALENDAR_CONFIG } from "../../constants";
import { useUpdateAppointmentMutation } from "../../hooks/queries/useAppointmentQuery";
import ConfirmationPrompt from "../ui/prompt/ConfirmationPrompt";


type Props = {
  date: Date;
  setDate: (date: Date) => void;
  appointments: AppointmentData[];
  staffList: StaffData[];
  openingHours: OpeningHoursData[];
};

const localeMap: Record<string, Locale> = {
  en: enGB,
  fr: fr,
  nl: nl,
};

const DayView = ({ date, appointments, staffList, openingHours }: Props) => {
  const { currentLanguage } = useLanguage();
  const baseLang = currentLanguage.split(/[-_]/)[0];
  const locale = localeMap[baseLang] || enGB;
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const [selectedAppointment, setSelectedAppointment] =
    useState<AppointmentData | null>(null);
  const [contextMenuPosition, setContextMenuPosition] = useState<{
    x: number;
    y: number;
  }>({ x: 0, y: 0 });
  const [showContextMenu, setShowContextMenu] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<{
    date: Date;
    hour: number;
    minute: number;
    duration?: number;
  } | null>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState<{ hour: number; minute: number } | null>(null);
  const [dragEnd, setDragEnd] = useState<{ hour: number; minute: number } | null>(null);

  // Appointment dragging state
  const [draggedAppointment, setDraggedAppointment] = useState<AppointmentData | null>(null);
  const [dragOverSlot, setDragOverSlot] = useState<{ hour: number; minute: number } | null>(null);
  const [dragPreviewPosition, setDragPreviewPosition] = useState<{ x: number; y: number } | null>(null);
  const { mutate: updateAppointmentMutation } = useUpdateAppointmentMutation();

  // Confirmation prompt state
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [pendingUpdate, setPendingUpdate] = useState<{
    appointment: AppointmentData;
    hour: number;
    minute: number;
  } | null>(null);

  // Zoom state
  const [zoomLevel, setZoomLevel] = useState(1); // 1 = 100%, 0.5 = 50%, 2 = 200%

  const totalHours = CALENDAR_CONFIG.endHour - CALENDAR_CONFIG.startHour;
  const totalIntervals = totalHours * 4;
  const INTERVALS = Array.from({ length: totalIntervals }, (_, i) => {
    const hour = CALENDAR_CONFIG.startHour + Math.floor(i / 4);
    const minute = (i % 4) * 15;
    return { hour, minute, index: i };
  });

  const baseIntervalHeight = 80;
  const intervalHeight = baseIntervalHeight * zoomLevel;

  useEffect(() => {
    const scrollToConfiguredHour = () => {
      if (scrollContainerRef.current) {
        const hoursFromStart =
          CALENDAR_CONFIG.scrollToHour - CALENDAR_CONFIG.startHour;
        const targetScroll = hoursFromStart * 4 * intervalHeight;
        scrollContainerRef.current.scrollTop = targetScroll;

        if (scrollContainerRef.current.scrollTop === targetScroll) {
          return true;
        }
      }
      return false;
    };

    const attemptScroll = (attempt = 0) => {
      if (attempt > 10) return;

      if (scrollToConfiguredHour()) {
        return;
      }

      setTimeout(
        () => attemptScroll(attempt + 1),
        Math.min(100 * Math.pow(1.5, attempt), 1000)
      );
    };

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        attemptScroll();
      });
    });
  }, [intervalHeight, date]);

  useEffect(() => {
    const handleGlobalMouseUp = () => {
      if (isDragging) {
        handleTimeSlotMouseUp();
      }
    };

    window.addEventListener('mouseup', handleGlobalMouseUp);
    return () => window.removeEventListener('mouseup', handleGlobalMouseUp);
  }, [isDragging, dragStart, dragEnd, date]);

  const getStaffColor = (staffId: string) => {
    const s = staffList.find((st) => st.id === staffId);
    return s?.color || "#888";
  };

  const parseAppointmentDate = (startDate: string) => {
    return parse(startDate, "dd/MM/yyyy, HH:mm", new Date(), { locale });
  };

  const handleAppointmentClick = (
    appointment: AppointmentData,
    position: { x: number; y: number }
  ) => {
    setSelectedAppointment(appointment);
    setContextMenuPosition(position);
    setShowContextMenu(true);
  };

  const handleCloseContextMenu = () => {
    setShowContextMenu(false);
    setSelectedAppointment(null);
  };

  const handleSaveNotes = (appointmentId: string, notes: string) => {
    console.log(`Saving notes for appointment ${appointmentId}:`, notes);
  };

  const handleTimeSlotMouseDown = (hour: number, minute: number) => {
    setIsDragging(true);
    setDragStart({ hour, minute });
    setDragEnd({ hour, minute });
  };

  const handleTimeSlotMouseEnter = (hour: number, minute: number) => {
    if (isDragging && dragStart) {
      setDragEnd({ hour, minute });
    }
  };

  const handleTimeSlotMouseUp = () => {
    if (isDragging && dragStart && dragEnd) {
      const startMinutes = dragStart.hour * 60 + dragStart.minute;
      const endMinutes = dragEnd.hour * 60 + dragEnd.minute;
      const actualStart = Math.min(startMinutes, endMinutes);
      const actualEnd = Math.max(startMinutes, endMinutes);
      const startHour = Math.floor(actualStart / 60);
      const startMinute = actualStart % 60;
      const durationMinutes = actualEnd - actualStart + 15;
      const duration = durationMinutes / 15;

      setSelectedTimeSlot({
        date: date,
        hour: startHour,
        minute: startMinute,
        duration: duration,
      });
      setShowCreateModal(true);
      
      setIsDragging(false);
      setDragStart(null);
      setDragEnd(null);
    }
  };

  const handleTimeSlotClick = (hour: number, minute: number) => {
    if (!isDragging) {
      setSelectedTimeSlot({
        date: date,
        hour,
        minute,
      });
      setShowCreateModal(true);
    }
  };

  const handleCloseCreateModal = () => {
    setShowCreateModal(false);
    setSelectedTimeSlot(null);
  };

  // Appointment drag handlers
  const handleAppointmentDragStart = (appointment: AppointmentData, e: React.DragEvent) => {
    setDraggedAppointment(appointment);
    
    // Create a custom drag image (invisible)
    const dragImage = document.createElement('div');
    dragImage.style.opacity = '0';
    dragImage.style.position = 'absolute';
    dragImage.style.top = '-1000px';
    document.body.appendChild(dragImage);
    e.dataTransfer.setDragImage(dragImage, 0, 0);
    
    // Clean up the drag image after a short delay
    setTimeout(() => {
      document.body.removeChild(dragImage);
    }, 0);
  };

  const handleAppointmentDragEnd = () => {
    setDraggedAppointment(null);
    setDragOverSlot(null);
    setDragPreviewPosition(null);
  };

  const handleDragOverCalendar = (e: React.DragEvent) => {
    if (!draggedAppointment) return;
    e.preventDefault();
    
    // Update preview position to follow cursor
    setDragPreviewPosition({ x: e.clientX, y: e.clientY });
  };

  const handleTimeslotDrop = (hour: number, minute: number) => {
    if (!draggedAppointment) return;
    
    // Add 60 minutes (4 timeslots) to compensate for positioning offset
    let adjustedMinute = minute + 60;
    let adjustedHour = hour;
    
    if (adjustedMinute >= 60) {
      adjustedHour += Math.floor(adjustedMinute / 60);
      adjustedMinute = adjustedMinute % 60;
    }
    
    // Store the pending update and show confirmation
    setPendingUpdate({ appointment: draggedAppointment, hour: adjustedHour, minute: adjustedMinute });
    setShowConfirmation(true);
  };

  const handleConfirmTimeChange = () => {
    console.log("DayView - handleConfirmTimeChange called", { draggedAppointment, pendingUpdate });
    if (!pendingUpdate) return;
    
    const { appointment, hour, minute } = pendingUpdate;
    
    // Calculate new start date
    const newStartDate = `${format(date, "dd/MM/yyyy")}, ${hour.toString().padStart(2, "0")}:${minute.toString().padStart(2, "0")}`;
    
    console.log("DayView - Updating appointment to:", newStartDate);
    
    // Update appointment - preserve all existing properties
    updateAppointmentMutation({
      id: appointment.id,
      staffId: appointment.staffId,
      updates: { 
        startDate: newStartDate,
        duration: appointment.duration,
        treatmentId: appointment.treatmentId,
        staffId: appointment.staffId,
        clientId: appointment.clientId || undefined,
        price: appointment.price,
        paid: appointment.paid,
        giftCard: appointment.giftCard,
        clientNoShow: appointment.clientNoShow
      }
    });
    
    // Clean up
    setDraggedAppointment(null);
    setDragOverSlot(null);
    setShowConfirmation(false);
    setPendingUpdate(null);
  };

  const handleCancelTimeChange = () => {
    console.log("DayView - handleCancelTimeChange called");
    // Clean up without updating
    setDraggedAppointment(null);
    setDragOverSlot(null);
    setShowConfirmation(false);
    setPendingUpdate(null);
  };

  const handleTimeslotDragOver = (e: React.DragEvent) => {
    e.preventDefault(); // Required to allow drop
  };

  const handleTimeslotDragEnter = (hour: number, minute: number) => {
    if (draggedAppointment) {
      setDragOverSlot({ hour, minute });
    }
  };


  const isSlotInDragRange = (hour: number, minute: number) => {
    if (!isDragging || !dragStart || !dragEnd) return false;
    
    const slotMinutes = hour * 60 + minute;
    const startMinutes = dragStart.hour * 60 + dragStart.minute;
    const endMinutes = dragEnd.hour * 60 + dragEnd.minute;
    const minMinutes = Math.min(startMinutes, endMinutes);
    const maxMinutes = Math.max(startMinutes, endMinutes);
    
    return slotMinutes >= minMinutes && slotMinutes <= maxMinutes;
  };

  const dayAppointments = appointments.filter((apt) => {
    const aptDate = parseAppointmentDate(apt.startDate);
    return format(aptDate, "yyyy-MM-dd") === format(date, "yyyy-MM-dd");
  });

  return (
    <div className="flex flex-col flex-1 font-dm-sans px-4 py-1">
      <div className="flex flex-col flex-1">
        <div className="flex mb-2 sticky top-0 z-10 bg-white/95 backdrop-blur-sm">
          <div className="w-20" />
          <div className="flex-1 flex items-center gap-2">
            <motion.div
              className={`flex-1 rounded-[22px] text-center py-3 transition-all duration-300 relative overflow-hidden ${
                isToday(date)
                  ? "bg-cal-orange text-white"
                  : "bg-gradient-to-br from-cal-orange/20 to-cal-orange-700/20 text-cal-orange-700"
              }`}
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              {isToday(date) && (
                <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent" />
              )}
              <div className="relative z-10 flex flex-row gap-3 items-center justify-center">
                <div className="text-sm font-semibold font-poppins">
                  {format(date, "EEEE", { locale })}
                </div>
                <div className="text-lg font-bold">
                  {format(date, "dd", { locale })}
                </div>
                <div className="text-xs font-medium opacity-80">
                  {format(date, "MMMM yyyy", { locale })}
                </div>
              </div>
            </motion.div>
            
            {/* Zoom Controls */}
            <div className="flex items-center gap-1 bg-white rounded-lg shadow-sm border border-gray-200 px-2 py-1">
              <button
                onClick={() => setZoomLevel(prev => Math.max(prev - 0.25, 0.5))}
                className="p-1.5 hover:bg-gray-100 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={zoomLevel <= 0.5}
                title="Zoom out"
              >
                <svg className="w-4 h-4 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                </svg>
              </button>
              <span className="text-xs font-medium text-gray-600 min-w-[3rem] text-center">
                {Math.round(zoomLevel * 100)}%
              </span>
              <button
                onClick={() => setZoomLevel(prev => Math.min(prev + 0.25, 3))}
                className="p-1.5 hover:bg-gray-100 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={zoomLevel >= 3}
                title="Zoom in"
              >
                <svg className="w-4 h-4 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              </button>
              <button
                onClick={() => setZoomLevel(1)}
                className="ml-1 px-2 py-1 text-xs hover:bg-gray-100 rounded transition-colors"
                title="Reset zoom"
              >
                Reset
              </button>
            </div>
          </div>
        </div>

        <div
          ref={scrollContainerRef}
          className="flex flex-1 overflow-y-auto max-h-[calc(100vh-200px)] scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100"
        >

          <div className="w-20 backdrop-blur-sm">
            {INTERVALS.map((interval) => {
              const showLabel = interval.minute === 0 || interval.minute === 30;
              return (
                <motion.div
                  key={interval.index}
                  className={`flex items-start justify-end pr-4 pt-1 font-medium border-b border-gray-100 ${
                    interval.minute === 45
                      ? "border-b-gray-300"
                      : interval.minute === 15
                      ? "border-dashed border-b-gray-300"
                      : ""
                  }`}
                  style={{ height: `${intervalHeight}px` }}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: interval.index * 0.002 }}
                >
                  {showLabel && (
                    <div className="text-right">
                      <div
                        className={`font-dm-sans font-medium leading-none tracking-[0.4px] ${
                          interval.minute === 0
                            ? "text-gray-700 text-base"
                            : "text-gray-500 text-sm"
                        }`}
                      >
                        {interval.minute === 0
                          ? `${interval.hour.toString().padStart(2, "0")}:00`
                          : `${interval.hour.toString().padStart(2, "0")}:30`}
                      </div>
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>

          <div className="flex-1 relative bg-white/50">
            <div
              className="relative"
              style={{ height: `${intervalHeight * totalIntervals}px` }}
              onDragOver={handleDragOverCalendar}
            >
              {(() => {
                // Get opening hours for this specific day
                const dayName = format(date, "EEEE");
                const dayOpeningHours = openingHours.find(
                  (oh) => oh.day.toLowerCase() === dayName.toLowerCase()
                );
                
                const isClosed = !dayOpeningHours;
                
                // Parse opening hours (format: "HH:mm")
                const openHour = dayOpeningHours ? parseInt(dayOpeningHours.openTime.split(':')[0]) : 8;
                const closeHour = dayOpeningHours ? parseInt(dayOpeningHours.closeTime.split(':')[0]) : 20;

                return (
                  <>
                    {/* Gray background for closed day (entire view) */}
                    {isClosed && (
                      <div 
                        className="absolute left-0 right-0 bg-gray-200/60 pointer-events-none z-0"
                        style={{
                          top: 0,
                          bottom: 0
                        }}
                      />
                    )}
                    
                    {/* Gray background for non-active hours (before opening) - only if not closed */}
                    {!isClosed && openHour > CALENDAR_CONFIG.startHour && (
                      <div 
                        className="absolute left-0 right-0 bg-gray-200/60 pointer-events-none z-0"
                        style={{
                          top: 0,
                          height: `${((openHour - CALENDAR_CONFIG.startHour) * 60 * intervalHeight) / 15}px`
                        }}
                      />
                    )}
                    
                    {/* Gray background for non-active hours (after closing) - only if not closed */}
                    {!isClosed && closeHour < CALENDAR_CONFIG.endHour && (
                      <div 
                        className="absolute left-0 right-0 bg-gray-200/60 pointer-events-none z-0"
                        style={{
                          top: `${((closeHour - CALENDAR_CONFIG.startHour) * 60 * intervalHeight) / 15}px`,
                          bottom: 0
                        }}
                      />
                    )}
                  </>
                );
              })()}

              {INTERVALS.map((interval) => (
                <div
                  key={interval.index}
                  className={`relative group cursor-pointer transition-colors border-b border-gray-100 ${
                    interval.minute === 45
                      ? "border-b-gray-300"
                      : interval.minute === 15
                      ? "border-dashed border-b-gray-300"
                      : ""
                  } ${
                    isSlotInDragRange(interval.hour, interval.minute)
                      ? "bg-cal-orange/20"
                      : "hover:bg-cal-orange/5"
                  }`}
                  style={{ height: `${intervalHeight}px` }}
                  onMouseDown={() => handleTimeSlotMouseDown(interval.hour, interval.minute)}
                  onMouseEnter={() => handleTimeSlotMouseEnter(interval.hour, interval.minute)}
                  onMouseUp={handleTimeSlotMouseUp}
                  onClick={() => handleTimeSlotClick(interval.hour, interval.minute)}
                  onDrop={() => handleTimeslotDrop(interval.hour, interval.minute)}
                  onDragOver={handleTimeslotDragOver}
                  onDragEnter={() => handleTimeslotDragEnter(interval.hour, interval.minute)}
                >
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-all duration-300">
                    <div className="absolute inset-0 bg-gradient-to-r from-cal-orange/10 to-cal-orange/5 rounded-lg mx-2 my-1" />
                    <div className="absolute top-3 left-4 text-sm font-medium text-cal-orange-700 bg-white/95 px-3 py-1.5 rounded-lg shadow-sm border border-cal-orange/20">
                      {(() => {
                        if (isDragging && dragStart && dragEnd) {
                          const startMinutes = dragStart.hour * 60 + dragStart.minute;
                          const endMinutes = dragEnd.hour * 60 + dragEnd.minute;
                          const minMinutes = Math.min(startMinutes, endMinutes);
                          const maxMinutes = Math.max(startMinutes, endMinutes);
                          
                          const startHour = Math.floor(minMinutes / 60);
                          const startMin = minMinutes % 60;
                          const endHour = Math.floor((maxMinutes + 15) / 60);
                          const endMin = (maxMinutes + 15) % 60;
                          
                          return `${startHour.toString().padStart(2, "0")}:${startMin.toString().padStart(2, "0")} - ${endHour.toString().padStart(2, "0")}:${endMin.toString().padStart(2, "0")}`;
                        }
                        
                        const endMinute = interval.minute + 15;
                        const endHour = interval.hour + Math.floor(endMinute / 60);
                        const adjustedEndMinute = endMinute % 60;
                        return `${interval.hour.toString().padStart(2, "0")}:${interval.minute.toString().padStart(2, "0")} - ${endHour.toString().padStart(2, "0")}:${adjustedEndMinute.toString().padStart(2, "0")}`;
                      })()}
                    </div>
                  </div>
                </div>
              ))}

              {(() => {

                const positionedAppointments = dayAppointments.map((apt) => {
                  const aptDate = parseAppointmentDate(apt.startDate);
                  const minutesSinceStartHour =
                    (aptDate.getHours() - CALENDAR_CONFIG.startHour) * 60 +
                    aptDate.getMinutes();
                  const topOffset =
                    (minutesSinceStartHour * intervalHeight) / 15;
                  const actualDurationMinutes = apt.duration * 15;
                  const heightPx =
                    (actualDurationMinutes * intervalHeight) / 15;
                  const endOffset = topOffset + heightPx;

                  return {
                    ...apt,
                    top: topOffset,
                    height: heightPx,
                    end: endOffset,
                    staffColor: getStaffColor(apt.staffId),
                  };
                });

                const appointmentLayers: any[][] = [];

                const sortedAppointments = [...positionedAppointments].sort(
                  (a, b) => {
                    if (a.top !== b.top) return a.top - b.top;
                    if ((a.clientId === null) !== (b.clientId === null)) {
                      return a.clientId === null ? 1 : -1;
                    }
                    return b.height - a.height;
                  }
                );

                sortedAppointments.forEach((apt) => {
                  let placed = false;

                  for (
                    let layerIndex = 0;
                    layerIndex < appointmentLayers.length;
                    layerIndex++
                  ) {
                    const layer = appointmentLayers[layerIndex];
                    const hasOverlap = layer.some((existingApt) => {
                      return !(
                        apt.top >= existingApt.end || apt.end <= existingApt.top
                      );
                    });

                    if (!hasOverlap) {
                      layer.push({
                        ...apt,
                        layerIndex,
                        isPrimary: layerIndex === 0,
                      });
                      placed = true;
                      break;
                    }
                  }

                  if (!placed) {
                    const layerIndex = appointmentLayers.length;
                    appointmentLayers.push([
                      { ...apt, layerIndex, isPrimary: layerIndex === 0 },
                    ]);
                  }
                });

                const allLayeredAppointments = appointmentLayers.flat();

                return allLayeredAppointments.map((apt) => {

                  const overlappingAppointments = allLayeredAppointments.filter(
                    (otherApt) => {
                      if (apt.id === otherApt.id) return false;
                      return !(
                        apt.top >= otherApt.end || apt.end <= otherApt.top
                      );
                    }
                  );

                  const isOverlapping = overlappingAppointments.length > 0;
                  const totalOverlapping = overlappingAppointments.length + 1;
                  const isPrimary = apt.isPrimary;

                  if (isPrimary) {
                    return (
                      <AppointmentCard
                        key={apt.id}
                        appointment={apt}
                        staffColor={apt.staffColor}
                        top={apt.top}
                        height={apt.height}
                        onClick={handleAppointmentClick}
                        width={100}
                        leftOffset={0}
                        isOverlapping={isOverlapping}
                        overlapIndex={0}
                        totalOverlapping={totalOverlapping}
                        isDragging={draggedAppointment?.id === apt.id}
                        onDragStart={handleAppointmentDragStart}
                        onDragEnd={handleAppointmentDragEnd}
                      />
                    );
                  } else {

                    const calculateResponsiveLayout = (
                      layerIndex: number,
                      totalLayers: number
                    ) => {

                      const minWidth = 25;
                      const maxUsableWidth = 95;

                      if (totalLayers <= 2) {

                        return {
                          width: 65,
                          leftOffset: 30,
                        };
                      } else if (totalLayers <= 3) {

                        const width = 50;
                        const leftOffset = layerIndex === 1 ? 25 : 45;
                        return { width, leftOffset };
                      } else if (totalLayers <= 4) {

                        const width = Math.max(
                          minWidth,
                          45 - (layerIndex - 1) * 5
                        );
                        const baseOffset = 20;
                        const offsetIncrement =
                          (maxUsableWidth - baseOffset) / (totalLayers - 1);
                        const leftOffset =
                          baseOffset + (layerIndex - 1) * offsetIncrement;
                        return {
                          width,
                          leftOffset: Math.min(
                            leftOffset,
                            maxUsableWidth - width
                          ),
                        };
                      } else {

                        const availableWidth = maxUsableWidth - minWidth;
                        const width = Math.max(
                          minWidth,
                          availableWidth / (totalLayers - 1)
                        );
                        const spacing =
                          (maxUsableWidth - width) / (totalLayers - 1);
                        const leftOffset = (layerIndex - 1) * spacing;
                        return {
                          width: Math.min(width, minWidth + 10),
                          leftOffset: Math.min(
                            leftOffset,
                            maxUsableWidth - minWidth
                          ),
                        };
                      }
                    };

                    const totalLayers = appointmentLayers.length;
                    const { width, leftOffset } = calculateResponsiveLayout(
                      apt.layerIndex,
                      totalLayers
                    );

                    return (
                      <AppointmentCard
                        key={apt.id}
                        appointment={apt}
                        staffColor={apt.staffColor}
                        top={apt.top}
                        height={apt.height}
                        onClick={handleAppointmentClick}
                        width={width}
                        leftOffset={leftOffset}
                        isOverlapping={isOverlapping}
                        overlapIndex={apt.layerIndex}
                        totalOverlapping={totalOverlapping}
                        isDragging={draggedAppointment?.id === apt.id}
                        onDragStart={handleAppointmentDragStart}
                        onDragEnd={handleAppointmentDragEnd}
                      />
                    );
                  }
                });
              })()}

              {/* Snap indicator showing where appointment will be placed */}
              {draggedAppointment && dragOverSlot && (
                <div
                  className="absolute pointer-events-none z-40 border-2 border-dashed border-blue-500 bg-blue-100/30 rounded"
                  style={{
                    left: '4px',
                    right: '4px',
                    top: `${(((dragOverSlot.hour - CALENDAR_CONFIG.startHour) * 60 + dragOverSlot.minute) * intervalHeight) / 15 + 1}px`,
                    height: `${(((draggedAppointment.durationInMinutes || draggedAppointment.duration * 15) * intervalHeight) / 15) - 2}px`,
                  }}
                >
                  <div className="absolute top-1 left-2 text-xs font-medium text-blue-700 bg-white/95 px-2 py-0.5 rounded shadow-sm">
                    Drop here
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {showContextMenu && selectedAppointment && (
        <AppointmentContextMenu
          appointment={selectedAppointment}
          staffColor={getStaffColor(selectedAppointment.staffId)}
          position={contextMenuPosition}
          onClose={handleCloseContextMenu}
          onSaveNotes={handleSaveNotes}
        />
      )}
      {showCreateModal && selectedTimeSlot && (
        <AppointmentCreateModal
          isOpen={showCreateModal}
          selectedDate={selectedTimeSlot.date}
          selectedTime={{
            hour: selectedTimeSlot.hour,
            minute: selectedTimeSlot.minute,
            duration: selectedTimeSlot.duration,
          }}
          onClose={handleCloseCreateModal}
        />
      )}
      <ConfirmationPrompt
        isOpen={showConfirmation}
        onClose={handleCancelTimeChange}
        onConfirm={handleConfirmTimeChange}
        title="Confirm Time Change"
        message="Are you sure you want to reschedule this appointment?"
        confirmText="Confirm"
      />

      {/* Drag preview that follows cursor */}
      {draggedAppointment && dragPreviewPosition && (
        <div
          className="fixed pointer-events-none z-50"
          style={{
            left: dragPreviewPosition.x,
            top: dragPreviewPosition.y,
            transform: 'translate(-50%, -50%)',
          }}
        >
          <div
            className="rounded-lg p-2 text-white shadow-2xl opacity-90"
            style={{
              backgroundColor: getStaffColor(draggedAppointment.staffId),
              width: '200px',
              minHeight: '60px',
            }}
          >
            <div className="font-semibold text-sm">{draggedAppointment.treatmentName}</div>
            {draggedAppointment.clientName && (
              <div className="text-xs text-white/80 mt-1">{draggedAppointment.clientName}</div>
            )}
            <div className="text-xs text-white/70 mt-1">
              {draggedAppointment.durationInMinutes || draggedAppointment.duration * 15} min
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DayView;