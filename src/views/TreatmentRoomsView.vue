<script setup lang="ts">
import { reactive, ref } from "vue";
import { useHospitalStore } from "../stores/hospital";
import AppModal from "../components/AppModal.vue";
import type { TreatmentRoom } from "../types";
import { uid } from "../lib";

const store = useHospitalStore();
const open = ref(false);
const form = reactive<TreatmentRoom>(blank());

function blank(): TreatmentRoom {
  return {
    id: "",
    code: "",
    name: "",
    type: "OPD",
    department: "อายุรกรรม",
    doctorId: store.db.employees.find((e) => e.role === "แพทย์")?.id ?? "",
    capacity: 1,
    status: "available",
    equipment: "",
  };
}

const tone: Record<string, string> = {
  available: "bg-emerald-50 border-emerald-200",
  busy: "bg-amber-50 border-amber-200",
  cleaning: "bg-slate-100 border-slate-200",
};

function startCreate() {
  Object.assign(form, blank(), { id: uid("room") });
  open.value = true;
}
function startEdit(r: TreatmentRoom) {
  Object.assign(form, r);
  open.value = true;
}
function save() {
  const exists = store.db.treatmentRooms.some((x) => x.id === form.id);
  if (exists) store.update("treatmentRooms", form.id, { ...form });
  else store.add("treatmentRooms", { ...form });
  open.value = false;
}
</script>

<template>
  <div>
    <div class="mb-4 flex justify-end">
      <button class="rounded-lg bg-his-700 px-4 py-2 text-sm text-white" @click="startCreate">+ ห้องตรวจ</button>
    </div>
    <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      <article
        v-for="r in store.db.treatmentRooms"
        :key="r.id"
        class="rounded-2xl border p-5 shadow-sm"
        :class="tone[r.status] || 'bg-white'"
      >
        <div class="flex items-start justify-between">
          <div>
            <div class="text-xs text-slate-500">{{ r.code }} · {{ r.type }}</div>
            <h2 class="text-lg font-semibold text-his-900">{{ r.name }}</h2>
          </div>
          <span class="rounded-full bg-white/80 px-2 py-0.5 text-xs">{{ r.status }}</span>
        </div>
        <p class="mt-2 text-sm">แผนก {{ r.department }}</p>
        <p class="text-sm">แพทย์: {{ store.employeeName(r.doctorId) }}</p>
        <p class="text-sm">ความจุ {{ r.capacity }} · {{ r.equipment }}</p>
        <div class="mt-3 flex gap-2">
          <button class="text-sm text-his-800 hover:underline" @click="startEdit(r)">แก้ไข</button>
          <button class="text-sm text-red-600 hover:underline" @click="store.remove('treatmentRooms', r.id)">ลบ</button>
        </div>
      </article>
    </div>

    <AppModal :open="open" title="ห้องตรวจ" @close="open = false">
      <div class="grid gap-3 sm:grid-cols-2">
        <label class="text-sm">รหัส<input v-model="form.code" class="mt-1 w-full rounded-md border px-3 py-2" /></label>
        <label class="text-sm">ประเภท
          <select v-model="form.type" class="mt-1 w-full rounded-md border px-3 py-2">
            <option>OPD</option><option>ER</option><option>IPD</option><option>Procedure</option>
          </select>
        </label>
        <label class="text-sm sm:col-span-2">ชื่อห้อง<input v-model="form.name" class="mt-1 w-full rounded-md border px-3 py-2" /></label>
        <label class="text-sm">แผนก<input v-model="form.department" class="mt-1 w-full rounded-md border px-3 py-2" /></label>
        <label class="text-sm">ความจุ<input type="number" v-model.number="form.capacity" class="mt-1 w-full rounded-md border px-3 py-2" /></label>
        <label class="text-sm">แพทย์ประจำ
          <select v-model="form.doctorId" class="mt-1 w-full rounded-md border px-3 py-2">
            <option v-for="e in store.db.employees" :key="e.id" :value="e.id">{{ e.firstName }} {{ e.lastName }}</option>
          </select>
        </label>
        <label class="text-sm">สถานะ
          <select v-model="form.status" class="mt-1 w-full rounded-md border px-3 py-2">
            <option>available</option><option>busy</option><option>cleaning</option>
          </select>
        </label>
        <label class="text-sm sm:col-span-2">อุปกรณ์<input v-model="form.equipment" class="mt-1 w-full rounded-md border px-3 py-2" /></label>
      </div>
      <div class="mt-5 flex justify-end">
        <button class="rounded-md bg-his-700 px-4 py-2 text-sm text-white" @click="save">บันทึก</button>
      </div>
    </AppModal>
  </div>
</template>
