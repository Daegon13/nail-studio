"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Appointment, AutomationLog, Client, DesignSnapshot } from "@/types";
import { calcNoShowRisk } from "@/lib/noshow";
import { addMinutes } from "date-fns";

type StudioState = {
  appointments: Appointment[];
  clients: Client[];
  logs: AutomationLog[];
  createAppointment: (input: {
    serviceId: string;
    techniqueId: string;
    startISO: string;
    durationMin: number;
    bufferMin: number;
    addOnIds: string[];
    total: number;
    design?: DesignSnapshot;
    client: { name: string; phone: string; email?: string };
    notes?: string;
    depositSuggested?: boolean;
  }) => Appointment;
  setStatus: (id: string, status: Appointment["status"]) => void;
  removeAppointment: (id: string) => void;
};

function id(prefix: string) {
  return `${prefix}_${Math.random().toString(16).slice(2)}_${Date.now()}`;
}

function normPhone(p: string) {
  return p.replace(/\D/g, "");
}

export const useStudioStore = create<StudioState>()(
  persist(
    (set, get) => ({
      appointments: [],
      clients: [],
      logs: [],
      createAppointment: (input) => {
        const now = new Date();
        const start = new Date(input.startISO);
        const end = addMinutes(start, input.durationMin);
        const blockedEnd = addMinutes(end, input.bufferMin);

        const phone = normPhone(input.client.phone);
        const existing = get().clients.find((c) => c.phone === phone);
        const isReturning = !!existing;

        const risk = calcNoShowRisk({ start, now, isReturning });

        const appt: Appointment = {
          id: id("appt"),
          createdAtISO: now.toISOString(),
          serviceId: input.serviceId,
          techniqueId: input.techniqueId,
          startISO: start.toISOString(),
          endISO: end.toISOString(),
          blockedEndISO: blockedEnd.toISOString(),
          addOnIds: input.addOnIds,
          total: input.total,
          design: input.design,
          client: { ...input.client, phone },
          notes: input.notes,
          noShowRisk: risk,
          status: "scheduled"
        };

        const nextClients = (() => {
          if (existing) {
            return get().clients.map((c) =>
              c.id === existing.id
                ? { ...c, name: input.client.name, email: input.client.email ?? c.email, visits: c.visits + 1, lastVisitISO: start.toISOString() }
                : c
            );
          }
          const newClient: Client = {
            id: id("client"),
            name: input.client.name,
            phone,
            email: input.client.email,
            visits: 1,
            lastVisitISO: start.toISOString()
          };
          return [...get().clients, newClient];
        })();

        const logs: AutomationLog[] = [];
        logs.push({
          id: id("log"),
          appointmentId: appt.id,
          createdAtISO: now.toISOString(),
          type: "calendar",
          message: "Generado archivo ICS para agregar al calendario."
        });
        logs.push({
          id: id("log"),
          appointmentId: appt.id,
          createdAtISO: now.toISOString(),
          type: "whatsapp",
          message: "Link de WhatsApp listo con confirmación prearmada."
        });
        logs.push({
          id: id("log"),
          appointmentId: appt.id,
          createdAtISO: now.toISOString(),
          type: "reminder-2h",
          message: "Recordatorio simulado programado 2h antes del turno."
        });
        if (input.depositSuggested) {
          logs.push({
            id: id("log"),
            appointmentId: appt.id,
            createdAtISO: now.toISOString(),
            type: "deposit-suggested",
            message: "Seña sugerida por No-Show Guard (riesgo alto)."
          });
        }

        set({
          appointments: [...get().appointments, appt].sort((a, b) => a.startISO.localeCompare(b.startISO)),
          clients: nextClients,
          logs: [...logs, ...get().logs]
        });

        return appt;
      },
      setStatus: (id, status) =>
        set({ appointments: get().appointments.map((a) => (a.id === id ? { ...a, status } : a)) }),
      removeAppointment: (id) =>
        set({
          appointments: get().appointments.filter((a) => a.id !== id),
          logs: get().logs.filter((l) => l.appointmentId !== id)
        })
    }),
    { name: "nails.studio.v1" }
  )
);
