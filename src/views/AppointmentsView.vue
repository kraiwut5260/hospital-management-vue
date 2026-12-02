<script setup lang="ts">
import { computed, reactive, ref } from "vue";
import { useHospitalStore } from "../stores/hospital";
import AppModal from "../components/AppModal.vue";
import SearchInput from "../components/SearchInput.vue";
import type { Appointment } from "../types";
import { todayISO, uid } from "../lib";

const store = useHospitalStore();
const q = ref("");
const open = ref(false);
const form = reactive<Appointment>(blank());

function doctors() {
  return store.db.employees.filter((e) => e.role === "แพทย์");
}

function blank(): Appointment {
  return {
    id: "",
    patientId: store.db.patients[0]?.id ?? "",
    doctorId: doctors()[0]?.id ?? "",
    roomId: store.db.treatmentRooms[0]?.id ?? "",
    date: todayISO(),
    time: "09:00",
    type: "ตรวจใหม่",
    chiefComplaint: "",
    status: "booked",
  };
}

const rows = computed(() =>
  store.db.appointments.filter((a) => {
    const s = `${store.patientName(a.patientId)} ${store.employeeName(a.doctorId)} ${a.type} ${a.status}`.toLowerCase();
    return s.includes(q.value.toLowerCase());
  }),
);

function startCreate() {
  Object.assign(form, blank(), { id: uid("apt") });
  open.value = true;
}
function startEdit(a: Appointment) {
  Object.assign(form, a);
  open.value = true;
}
function save() {
  const exists = store.db.appointments.some((x) => x.id === form.id);
  if (exists) store.update("appointments", form.id, { ...form });
  else store.add("appointments", { ...form });
  open.value = false;
}
</script>

<template>
  <div>
    <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
      <SearchInput v-model="q" placeholder="ค้นหานัด / ผู้ป่วย / แพทย์" />
      <button class="rounded-lg bg-his-700 px-4 py-2 text-sm text-white" @click="startCreate">+ นัดหมาย</button>
    </div>
    <div class="overflow-hidden rounded-2xl border bg-white shadow-sm">
      <table class="w-full text-left text-sm">
        <thead class="bg-slate-50 text-xs uppercase text-slate-500">
          <tr>
            <th class="px-4 py-3">วันเวลา</th>
            <th>ผู้ป่วย</th>
            <th>แพทย์</th>
            <th>ห้อง</th>
            <th>ประเภท</th>
            <th>อาการสำคัญ</th>
            <th>สถานะ</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="a in rows" :key="a.id" class="border-t">
            <td class="px-4 py-3">{{ a.date }} {{ a.time }}</td>
            <td>{{ store.patientName(a.patientId) }}</td>
            <td>{{ store.employeeName(a.doctorId) }}</td>
            <td>{{ store.roomName(a.roomId) }}</td>
            <td>{{ a.type }}</td>
            <td>{{ a.chiefComplaint }}</td>
            <td>{{ a.status }}</td>
            <td class="px-4 text-right">
              <button class="text-his-700 hover:underline" @click="startEdit(a)">แก้ไข</button>
              <button class="ml-3 text-red-600 hover:underline" @click="store.remove('appointments', a.id)">ลบ</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <AppModal :open="open" title="นัดหมาย" @close="open = false">
      <div class="grid gap-3 sm:grid-cols-2">
        <label class="text-sm">ผู้ป่วย
          <select v-model="form.patientId" class="mt-1 w-full rounded-md border px-3 py-2">
            <option v-for="p in store.db.patients" :key="p.id" :value="p.id">{{ p.hn }} {{ p.firstName }} {{ p.lastName }}</option>
          </select>
        </label>
        <label class="text-sm">แพทย์
          <select v-model="form.doctorId" class="mt-1 w-full rounded-md border px-3 py-2">
            <option v-for="d in doctors()" :key="d.id" :value="d.id">{{ d.firstName }} {{ d.lastName }}</option>
          </select>
        </label>
        <label class="text-sm">ห้อง
          <select v-model="form.roomId" class="mt-1 w-full rounded-md border px-3 py-2">
            <option v-for="r in store.db.treatmentRooms" :key="r.id" :value="r.id">{{ r.code }} {{ r.name }}</option>
          </select>
        </label>
        <label class="text-sm">ประเภท<input v-model="form.type" class="mt-1 w-full rounded-md border px-3 py-2" /></label>
        <label class="text-sm">วันที่<input type="date" v-model="form.date" class="mt-1 w-full rounded-md border px-3 py-2" /></label>
        <label class="text-sm">เวลา<input type="time" v-model="form.time" class="mt-1 w-full rounded-md border px-3 py-2" /></label>
        <label class="text-sm sm:col-span-2">อาการสำคัญ<input v-model="form.chiefComplaint" class="mt-1 w-full rounded-md border px-3 py-2" /></label>
        <label class="text-sm">สถานะ
          <select v-model="form.status" class="mt-1 w-full rounded-md border px-3 py-2">
            <option>booked</option>
            <option>waiting</option>
            <option>checked-in</option>
            <option>in-room</option>
            <option>completed</option>
            <option>cancelled</option>
          </select>
        </label>
      </div>
      <div class="mt-5 flex justify-end gap-2">
        <button class="rounded-md px-4 py-2 text-sm" @click="open = false">ยกเลิก</button>
        <button class="rounded-md bg-his-700 px-4 py-2 text-sm text-white" @click="save">บันทึก</button>
      </div>
    </AppModal>
  </div>
</template>
