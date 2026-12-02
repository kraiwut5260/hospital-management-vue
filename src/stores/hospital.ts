import { defineStore } from "pinia";
import { computed, ref } from "vue";
import type { CollectionKey, HospitalDB } from "../types";
import { accountTotal } from "../lib";

const LS_KEY = "medicare-his-db-v1";

const FILES: Record<CollectionKey, string> = {
  patients: "/data/patients.json",
  employees: "/data/employees.json",
  patientRights: "/data/patientRights.json",
  treatmentRooms: "/data/treatmentRooms.json",
  appointments: "/data/appointments.json",
  queue: "/data/queue.json",
  checkInOut: "/data/checkInOut.json",
  medicalRecords: "/data/medicalRecords.json",
  medications: "/data/medications.json",
  accounting: "/data/accounting.json",
};

function emptyDb(): HospitalDB {
  return {
    patients: [],
    employees: [],
    patientRights: [],
    treatmentRooms: [],
    appointments: [],
    queue: [],
    checkInOut: [],
    medicalRecords: [],
    medications: [],
    accounting: [],
  };
}

export const useHospitalStore = defineStore("hospital", () => {
  const db = ref<HospitalDB>(emptyDb());
  const loaded = ref(false);
  const error = ref("");

  function persist() {
    localStorage.setItem(LS_KEY, JSON.stringify(db.value));
  }

  async function load(forceSeed = false) {
    error.value = "";
    try {
      if (!forceSeed) {
        const cached = localStorage.getItem(LS_KEY);
        if (cached) {
          db.value = { ...emptyDb(), ...JSON.parse(cached) };
          loaded.value = true;
          return;
        }
      }
      const entries = await Promise.all(
        (Object.keys(FILES) as CollectionKey[]).map(async (key) => {
          const res = await fetch(FILES[key]);
          if (!res.ok) throw new Error(`โหลด ${key} ไม่สำเร็จ`);
          return [key, await res.json()] as const;
        }),
      );
      const next = emptyDb();
      for (const [key, value] of entries) next[key] = value as never;
      db.value = next;
      persist();
      loaded.value = true;
    } catch (e) {
      error.value = e instanceof Error ? e.message : "โหลดข้อมูลไม่สำเร็จ";
      loaded.value = true;
    }
  }

  function add<K extends CollectionKey>(key: K, item: HospitalDB[K][number]) {
    db.value[key].unshift(item as never);
    persist();
  }

  function update<K extends CollectionKey>(
    key: K,
    id: string,
    patch: Partial<HospitalDB[K][number]>,
  ) {
    const list = db.value[key] as { id: string }[];
    const i = list.findIndex((x) => x.id === id);
    if (i >= 0) {
      list[i] = { ...list[i], ...patch };
      persist();
    }
  }

  function remove(key: CollectionKey, id: string) {
    db.value[key] = db.value[key].filter((x) => x.id !== id) as never;
    persist();
  }

  function patientName(id: string) {
    const p = db.value.patients.find((x) => x.id === id);
    return p ? `${p.hn} ${p.firstName} ${p.lastName}` : "-";
  }

  function patientName1(id: string) {
    const p = db.value.patients.find((x) => x.id === id);
    return p ? `${p.hn} ${p.firstName} ${p.lastName}   ${p.bloodType} ${p.gender}` : "-";
  }


    function patientName2(id: string) {
    const p = db.value.patients.find((x) => x.id === id);
    return p ? `${p.hn} ${p.firstName}  ' นามสกลุ '  ${p.lastName}   เบอร์โทร ${p.phone} ${p.registeredAt}` : "-";
  }


  function employeeName(id: string) {
    const e = db.value.employees.find((x) => x.id === id);
    return e ? `${e.firstName} ${e.lastName}` : "-";
  }

  function roomName(id: string) {
    const r = db.value.treatmentRooms.find((x) => x.id === id);
    return r ? `${r.code} ${r.name}` : "-";
  }

  function rightName(id: string) {
    return db.value.patientRights.find((x) => x.id === id)?.name ?? "-";
  }

  const today = new Date().toISOString().slice(0, 10);

  const kpis = computed(() => {
    const visitsOpen = db.value.checkInOut.filter((x) => x.status === "in-hospital").length;
    const waiting = db.value.queue.filter((x) => x.status === "waiting").length;
    const apptToday = db.value.appointments.filter((x) => x.date === today).length;
    const invoices = db.value.accounting.filter((x) => x.type === "invoice" && x.date === today);
    const expenses = db.value.accounting.filter((x) => x.type === "expense");
    const revenue = invoices.reduce((s, d) => s + accountTotal(d.items, d.discount), 0);
    const expenseSum = expenses.reduce((s, d) => s + accountTotal(d.items, d.discount), 0);
    const lowMeds = db.value.medications.filter((m) => m.stock <= m.reorderLevel).length;
    const busyRooms = db.value.treatmentRooms.filter((r) => r.status === "busy").length;
    return {
      patients: db.value.patients.length,
      visitsOpen,
      waiting,
      apptToday,
      revenue,
      expenseSum,
      lowMeds,
      busyRooms,
      rooms: db.value.treatmentRooms.length,
    };
  });

  function exportJson() {
    const blob = new Blob([JSON.stringify(db.value, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `hospital-db-${today}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function resetToSeed() {
    localStorage.removeItem(LS_KEY);
    await load(true);
  }

  return {
    db,
    loaded,
    error,
    load,
    add,
    update,
    remove,
    patientName,
    patientName1,
      patientName2,
    employeeName,
    roomName,
    rightName,
    kpis,
    exportJson,
    resetToSeed,
  };
});
