<script setup lang="ts">
import { reactive, ref } from "vue";
import { useHospitalStore } from "../stores/hospital";
import AppModal from "../components/AppModal.vue";
import type { PatientRight } from "../types";
import { uid } from "../lib";

const store = useHospitalStore();
const open = ref(false);
const form = reactive<PatientRight>(blank());

function blank(): PatientRight {
  return {
    id: "",
    code: "",
    name: "",
    payer: "",
    coveragePercent: 100,
    copay: 0,
    requiresAuth: false,
    status: "active",
    note: "",
  };
}

function startCreate() {
  Object.assign(form, blank(), { id: uid("right") });
  open.value = true;
}
function startEdit(r: PatientRight) {
  Object.assign(form, r);
  open.value = true;
}
function save() {
  const exists = store.db.patientRights.some((x) => x.id === form.id);
  if (exists) store.update("patientRights", form.id, { ...form });
  else store.add("patientRights", { ...form });
  open.value = false;
}

function countPatients(id: string) {
  return store.db.patients.filter((p) => p.rightId === id).length;
}
</script>

<template>
  <div>
    <div class="mb-4 flex justify-end">
      <button class="rounded-lg bg-his-700 px-4 py-2 text-sm text-white" @click="startCreate">+ สิทธิ</button>
    </div>
    <div class="grid gap-4 md:grid-cols-2">
      <article v-for="r in store.db.patientRights" :key="r.id" class="rounded-2xl border bg-white p-5 shadow-sm">
        <div class="flex justify-between">
          <div>
            <div class="text-xs text-slate-500">{{ r.code }}</div>
            <h2 class="text-lg font-semibold">{{ r.name }}</h2>
          </div>
          <span class="text-sm text-his-800">{{ countPatients(r.id) }} คน</span>
        </div>
        <p class="mt-2 text-sm">ผู้จ่าย: {{ r.payer }}</p>
        <p class="text-sm">คุ้มครอง {{ r.coveragePercent }}% · Copay {{ r.copay }} บาท</p>
        <p class="text-sm">อนุมัติล่วงหน้า: {{ r.requiresAuth ? "ต้องขอ" : "ไม่ต้อง" }}</p>
        <p class="mt-1 text-xs text-slate-500">{{ r.note }}</p>
        <div class="mt-3">
          <button class="text-sm text-his-800 hover:underline" @click="startEdit(r)">แก้ไข</button>
          <button class="ml-3 text-sm text-red-600 hover:underline" @click="store.remove('patientRights', r.id)">ลบ</button>
        </div>
      </article>
    </div>
    <AppModal :open="open" title="สิทธิผู้ป่วย" @close="open = false">
      <div class="grid gap-3 sm:grid-cols-2">
        <label class="text-sm">รหัส<input v-model="form.code" class="mt-1 w-full rounded-md border px-3 py-2" /></label>
        <label class="text-sm">สถานะ
          <select v-model="form.status" class="mt-1 w-full rounded-md border px-3 py-2">
            <option>active</option><option>inactive</option>
          </select>
        </label>
        <label class="text-sm sm:col-span-2">ชื่อสิทธิ<input v-model="form.name" class="mt-1 w-full rounded-md border px-3 py-2" /></label>
        <label class="text-sm sm:col-span-2">ผู้จ่าย<input v-model="form.payer" class="mt-1 w-full rounded-md border px-3 py-2" /></label>
        <label class="text-sm">% คุ้มครอง<input type="number" v-model.number="form.coveragePercent" class="mt-1 w-full rounded-md border px-3 py-2" /></label>
        <label class="text-sm">Copay<input type="number" v-model.number="form.copay" class="mt-1 w-full rounded-md border px-3 py-2" /></label>
        <label class="text-sm flex items-center gap-2 sm:col-span-2">
          <input type="checkbox" v-model="form.requiresAuth" /> ต้องขออนุมัติก่อนรักษา
        </label>
        <label class="text-sm sm:col-span-2">หมายเหตุ<input v-model="form.note" class="mt-1 w-full rounded-md border px-3 py-2" /></label>
      </div>
      <div class="mt-5 flex justify-end">
        <button class="rounded-md bg-his-700 px-4 py-2 text-sm text-white" @click="save">บันทึก</button>
      </div>
    </AppModal>
  </div>
</template>
