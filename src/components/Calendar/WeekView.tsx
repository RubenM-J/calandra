import { addDays, format, isToday, Locale, parse, startOfWeek } from "date-fns";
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
import { useEffect, useRef, useState, useMemo, useCallback } from "react";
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

const WeekView = ({ date, appointments, staffList, openingHours }: Props) => {
  const { currentLanguage, t } = useLanguage();
  const baseLang = currentLanguage.split(/[-_]/)[0];
  const locale = localeMap[baseLang] || enGB;
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const getShortDayName = (date: Date) => {
    const dayIndex = date.getDay();
    const dayKeys = ['sunday_short', 'monday_short', 'tuesday_short', 'wednesday_short', 'thursday_short', 'friday_short', 'saturday_short'];
    return t(dayKeys[dayIndex] as any);
  };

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

  // Timeslot selection dragging state
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState<{ dayIndex: number; hour: number; minute: number } | null>(null);
  const [dragEnd, setDragEnd] = useState<{ dayIndex: number; hour: number; minute: number } | null>(null);

  // Appointment dragging state
  const [draggedAppointment, setDraggedAppointment] = useState<AppointmentData | null>(null);
  const [dragOverSlot, setDragOverSlot] = useState<{ dayIndex: number; hour: number; minute: number } | null>(null);
  const { mutate: updateAppointmentMutation } = useUpdateAppointmentMutation();

  // Confirmation prompt state
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [pendingUpdate, setPendingUpdate] = useState<{
    appointment: AppointmentData;
    dayDate: Date;
    hour: number;
    minute: number;
  } | null>(null);


  const { INTERVALS, totalIntervals, days } = useMemo(() => {
    const totalHours = CALENDAR_CONFIG.endHour - CALENDAR_CONFIG.startHour;
    const totalIntervals = totalHours * 4;
    const INTERVALS = Array.from({ length: totalIntervals }, (_, i) => {
      const hour = CALENDAR_CONFIG.startHour + Math.floor(i / 4);
      const minute = (i % 4) * 15;
      return { hour, minute, index: i };
    });

    const weekStart = startOfWeek(date, { locale, weekStartsOn: 1 });
    const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

    return { INTERVALS, totalIntervals, days };
  }, [date, locale]);

  const intervalHeight = 30;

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
  }, [isDragging, dragStart, dragEnd]);

  const getStaffColor = useCallback(
    (staffId: string) => {
      const s = staffList.find((st) => st.id === staffId);
      return s?.color || "#888";
    },
    [staffList]
  );

  const parseAppointmentDate = useCallback(
    (startDate: string) => {
      return parse(startDate, "dd/MM/yyyy, HH:mm", new Date(), { locale });
    },
    [locale]
  );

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

  const handleTimeSlotMouseDown = (dayIndex: number, hour: number, minute: number) => {
    setIsDragging(true);
    setDragStart({ dayIndex, hour, minute });
    setDragEnd({ dayIndex, hour, minute });
  };

  const handleTimeSlotMouseEnter = (dayIndex: number, hour: number, minute: number) => {
    if (isDragging && dragStart) {
      // Only allow dragging within the same day
      if (dayIndex === dragStart.dayIndex) {
        setDragEnd({ dayIndex, hour, minute });
      }
    }
  };

  const handleTimeSlotMouseUp = () => {
    if (isDragging && dragStart && dragEnd && dragStart.dayIndex === dragEnd.dayIndex) {
      const startMinutes = dragStart.hour * 60 + dragStart.minute;
      const endMinutes = dragEnd.hour * 60 + dragEnd.minute;
      const actualStart = Math.min(startMinutes, endMinutes);
      const actualEnd = Math.max(startMinutes, endMinutes);
      const startHour = Math.floor(actualStart / 60);
      const startMinute = actualStart % 60;
      const durationMinutes = actualEnd - actualStart + 15;
      const duration = durationMinutes / 15;

      const clickedDate = days[dragStart.dayIndex];
      setSelectedTimeSlot({
        date: clickedDate,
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

  const handleTimeSlotClick = (
    dayIndex: number,
    hour: number,
    minute: number
  ) => {
    if (!isDragging) {
      const clickedDate = days[dayIndex];
      setSelectedTimeSlot({
        date: clickedDate,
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
  const handleAppointmentDragStart = useCallback((appointment: AppointmentData) => {
    setDraggedAppointment(appointment);
  }, []);

  const handleAppointmentDragEnd = useCallback(() => {
    setDraggedAppointment(null);
    setDragOverSlot(null);
  }, []);

  const handleTimeslotDrop = useCallback((dayDate: Date, hour: number, minute: number) => {
    if (!draggedAppointment) return;
    
    // Add 60 minutes (4 timeslots) to compensate for positioning offset
    let adjustedMinute = minute + 60;
    let adjustedHour = hour;
    
    if (adjustedMinute >= 60) {
      adjustedHour += Math.floor(adjustedMinute / 60);
      adjustedMinute = adjustedMinute % 60;
    }
    
    // Store the pending update and show confirmation
    setPendingUpdate({ appointment: draggedAppointment, dayDate, hour: adjustedHour, minute: adjustedMinute });
    setShowConfirmation(true);
  }, [draggedAppointment]);

  const handleConfirmTimeChange = useCallback(() => {
    if (!pendingUpdate) return;
    
    const { appointment, dayDate, hour, minute } = pendingUpdate;
    
    // Calculate new start date
    const newStartDate = `${format(dayDate, "dd/MM/yyyy")}, ${hour.toString().padStart(2, "0")}:${minute.toString().padStart(2, "0")}`;
    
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
  }, [pendingUpdate, updateAppointmentMutation]);

  const handleCancelTimeChange = useCallback(() => {
    // Clean up without updating
    setDraggedAppointment(null);
    setDragOverSlot(null);
    setShowConfirmation(false);
    setPendingUpdate(null);
  }, []);

  const handleTimeslotDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault(); // Required to allow drop
  }, []);

  const handleTimeslotDragEnter = useCallback((dayIndex: number, hour: number, minute: number) => {
    if (draggedAppointment) {
      setDragOverSlot({ dayIndex, hour, minute });
    }
  }, [draggedAppointment]);

  const isSlotInDragRange = (dayIndex: number, hour: number, minute: number) => {
    if (!isDragging || !dragStart || !dragEnd) return false;
    
    // Only highlight slots in the same day
    if (dayIndex !== dragStart.dayIndex) return false;
    
    const slotMinutes = hour * 60 + minute;
    const startMinutes = dragStart.hour * 60 + dragStart.minute;
    const endMinutes = dragEnd.hour * 60 + dragEnd.minute;
    const minMinutes = Math.min(startMinutes, endMinutes);
    const maxMinutes = Math.max(startMinutes, endMinutes);
    
    return slotMinutes >= minMinutes && slotMinutes <= maxMinutes;
  };

  return (
    <div className="flex flex-col flex-1 font-dm-sans px-4 py-1">
      <div className="flex flex-col flex-1">
        <div className="flex mb-2 sticky top-0 z-10 bg-white/95 backdrop-blur-sm">
          <div className="w-16" />
          <div className="flex-1 flex">
            {days.map((day, index) => {
              const isSelectedDay =
                format(day, "yyyy-MM-dd") === format(date, "yyyy-MM-dd");
              const isTodayDay = isToday(day);

              return (
                <motion.div
                  key={day.toISOString()}
                  className={`flex-1 rounded-[22px] text-center py-3 transition-all duration-300 relative overflow-hidden ${
                    isTodayDay
                      ? "bg-cal-orange text-white"
                      : isSelectedDay
                        ? "bg-cal-orange/30 text-cal-orange"
                        : ""
                  }`}
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.01 }}
                >
                  {isTodayDay && (
                    <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent" />
                  )}
                  <div className="relative z-10 flex flex-col items-center justify-center">
                    <div className="text-xs font-medium font-poppins mb-1">
                      {format(day, "dd.MM", { locale })}
                    </div>
                    <div className="text-sm font-semibold">
                      {getShortDayName(day)}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        <div
          ref={scrollContainerRef}
          className="flex flex-1 overflow-y-auto max-h-[calc(100vh-200px)] scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100"
        >

          <div className="w-16 backdrop-blur-sm">
            {INTERVALS.map((interval) => {

              const showLabel = interval.minute === 0 || interval.minute === 30;
              return (
                <div
                  key={interval.index}
                  className={`h-15 flex items-start justify-end pr-3 pt-1 font-medium border-b border-gray-100 ${
                    interval.minute === 45
                      ? "border-b-gray-300"
                      : interval.minute === 15
                      ? "border-dashed border-b-gray-300"
                      : ""
                  }`}
                  style={{ height: `${intervalHeight}px` }}
                >
                  {showLabel && (
                    <div className="text-right">
                      <div
                        className={`font-dm-sans font-medium leading-none tracking-[0.4px] ${
                          interval.minute === 0
                            ? "text-gray-700 text-sm"
                            : "text-gray-500 text-xs"
                        }`}
                      >
                        {interval.minute === 0
                          ? `${interval.hour.toString().padStart(2, "0")}:00`
                          : `${interval.hour.toString().padStart(2, "0")}:30`}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex-1 flex relative">
            {days.map((day, dayIndex) => {
              const columnHeight = intervalHeight * totalIntervals;

              const dayKey = format(day, "yyyy-MM-dd");
              const apptsForDay = useMemo(() => {
                return appointments.filter((apt) => {
                  const aptDate = parseAppointmentDate(apt.startDate);
                  return format(aptDate, "yyyy-MM-dd") === dayKey;
                });
              }, [appointments, dayKey, parseAppointmentDate]);

              // Get opening hours for this specific day
              const dayName = format(day, "EEEE");
              const dayOpeningHours = openingHours.find(
                (oh) => oh.day.toLowerCase() === dayName.toLowerCase()
              );
              
              const isClosed = !dayOpeningHours;
              
              // Parse opening hours (format: "HH:mm")
              const openHour = dayOpeningHours ? parseInt(dayOpeningHours.openTime.split(':')[0]) : 8;
              const closeHour = dayOpeningHours ? parseInt(dayOpeningHours.closeTime.split(':')[0]) : 20;

              return (
                <div
                  key={dayIndex}
                  className="flex-1 border-l border-gray-200 relative bg-white/50"
                  style={{ height: `${columnHeight}px` }}
                >
                  {/* Gray background for closed days (entire column) */}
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
                        isSlotInDragRange(dayIndex, interval.hour, interval.minute)
                          ? "bg-cal-orange/20"
                          : "hover:bg-cal-orange/5"
                      }`}
                      style={{ height: `${intervalHeight}px` }}
                      onMouseDown={() => handleTimeSlotMouseDown(dayIndex, interval.hour, interval.minute)}
                      onMouseEnter={() => handleTimeSlotMouseEnter(dayIndex, interval.hour, interval.minute)}
                      onMouseUp={handleTimeSlotMouseUp}
                      onClick={() =>
                        handleTimeSlotClick(
                          dayIndex,
                          interval.hour,
                          interval.minute
                        )
                      }
                      onDrop={() => handleTimeslotDrop(day, interval.hour, interval.minute)}
                      onDragOver={handleTimeslotDragOver}
                      onDragEnter={() => handleTimeslotDragEnter(dayIndex, interval.hour, interval.minute)}
                    >
                      {/* Drop indicator when dragging appointment */}
                      {draggedAppointment && dragOverSlot?.dayIndex === dayIndex && dragOverSlot?.hour === interval.hour && dragOverSlot?.minute === interval.minute && (
                        <div 
                          className="absolute bg-blue-500/20 border-2 border-blue-500 border-dashed rounded-md pointer-events-none z-10"
                          style={{ 
                            left: '4px',
                            right: '4px',
                            top: '1px',
                            height: `${(((draggedAppointment.durationInMinutes || draggedAppointment.duration * 15) * intervalHeight) / 15) - 2}px`,
                          }}
                        >
                          <div className="absolute top-1 left-2 text-xs font-medium text-blue-700 bg-white/95 px-2 py-1 rounded shadow-sm">
                            Drop here
                          </div>
                        </div>
                      )}

                      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-all duration-200">
                        <div className="absolute inset-0 bg-cal-orange/8 rounded-lg mx-1 my-1" />
                        <div className="absolute top-2 left-2 text-xs font-medium text-cal-orange-700 bg-white/90 px-2 py-1 rounded-md shadow-sm">
                          {(() => {
                            if (isDragging && dragStart && dragEnd && dragStart.dayIndex === dayIndex) {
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
                  {useMemo(() => {
                    const positionedAppointments = apptsForDay.map((apt) => {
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
                            apt.top >= existingApt.end ||
                            apt.end <= existingApt.top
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

                      const overlappingAppointments =
                        allLayeredAppointments.filter((otherApt) => {
                          if (apt.id === otherApt.id) return false;
                          return !(
                            apt.top >= otherApt.end || apt.end <= otherApt.top
                          );
                        });

                      const isOverlapping = overlappingAppointments.length > 0;
                      const totalOverlapping =
                        overlappingAppointments.length + 1;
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
                  }, [
                    apptsForDay,
                    parseAppointmentDate,
                    getStaffColor,
                    intervalHeight,
                    handleAppointmentClick,
                    draggedAppointment,
                  ])}
                </div>
              );
            })}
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
    </div>
  );
};

export default WeekView;
