import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Bell, LoaderCircle, X } from "lucide-react";
import { useApp } from "../context/AppContext";

function NotificationItem({
  text,
  date,
  read,
}: {
  text: string;
  date: string;
  read: boolean;
}) {
  return (
    <article
      className={`border-b border-slate-50 px-4 py-3 last:border-b-0 ${
        !read ? "bg-[#EFF6FF]" : "bg-white"
      }`}
    >
      <p className="text-sm leading-5 text-[#0F172A]">{text}</p>

      <p className="mt-1 text-xs text-slate-400">{date}</p>
    </article>
  );
}

function EmptyNotifications() {
  return (
    <div className="p-6 text-center">
      <Bell className="mx-auto mb-2 h-8 w-8 text-slate-300" />

      <p className="text-sm text-slate-400">Sin notificaciones</p>
    </div>
  );
}

export function NotifBell() {
  const { notifications, unreadCount, markAllRead } = useApp();

  const [isOpen, setIsOpen] = useState(false);
  const [markingRead, setMarkingRead] = useState(false);

  const notificationLabel =
    unreadCount > 99 ? "99+" : String(unreadCount);

  const toggleNotifications = async () => {
    const nextState = !isOpen;

    setIsOpen(nextState);

    if (!nextState || unreadCount === 0 || markingRead) {
      return;
    }

    setMarkingRead(true);

    try {
      await markAllRead();
    } finally {
      setMarkingRead(false);
    }
  };

  const closeNotifications = () => {
    if (!markingRead) {
      setIsOpen(false);
    }
  };

  return (
    <div className={`relative ${isOpen ? "z-50" : ""}`}>
      <button
        type="button"
        onClick={() => void toggleNotifications()}
        aria-label="Abrir notificaciones"
        aria-expanded={isOpen}
        className="relative rounded-xl bg-[#F1F5F9] p-2 transition-colors hover:bg-[#EFF6FF]"
      >
        <motion.div
          animate={
            unreadCount > 0
              ? { rotate: [0, -10, 10, -10, 0] }
              : { rotate: 0 }
          }
          transition={{ duration: 0.5 }}
        >
          <Bell className="h-4 w-4 text-slate-500" />
        </motion.div>

        {unreadCount > 0 && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute right-1 top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#F59E0B] px-1 text-[0.625rem] font-extrabold text-white"
          >
            {notificationLabel}
          </motion.span>
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            <button
              type="button"
              onClick={closeNotifications}
              aria-label="Cerrar notificaciones"
              className="fixed inset-0 z-30 cursor-default"
            />

            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              transition={{ duration: 0.18 }}
              className="absolute right-0 top-12 z-40 w-80 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-2xl"
            >
              <header className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                <div>
                  <h3 className="text-[0.9375rem] font-bold text-[#0F172A]">
                    Notificaciones
                  </h3>

                  {notifications.length > 0 && (
                    <p className="text-xs text-slate-400">
                      {notifications.length} en total
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={closeNotifications}
                  disabled={markingRead}
                  aria-label="Cerrar panel de notificaciones"
                  className="rounded-lg p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-[#0F172A] disabled:opacity-50"
                >
                  <X className="h-4 w-4" />
                </button>
              </header>

              {markingRead && (
                <div className="flex items-center justify-center gap-2 border-b border-slate-100 bg-slate-50 px-4 py-2 text-xs text-slate-500">
                  <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
                  Actualizando notificaciones...
                </div>
              )}

              <div className="max-h-72 overflow-y-auto">
                {notifications.length === 0 ? (
                  <EmptyNotifications />
                ) : (
                  notifications.map((notification) => (
                    <NotificationItem
                      key={notification.id}
                      text={notification.text}
                      date={notification.date}
                      read={notification.read}
                    />
                  ))
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

