<script setup lang="ts">
import { reactive, ref } from "vue";
import { useHospitalStore } from "../stores/hospital";
import AppModal from "../components/AppModal.vue";
import type { MedicalRecord } from "../types";
import { todayISO, uid } from "../lib";

const store = useHospitalStore();
const open = ref(false);
const form = reactive<MedicalRecord>(blank());

function blank(): MedicalRecord {
  return {
    id: "",
    patientId: store.db.patients[0]?.id ?? "",
    visitNo: store.db.checkInOut[0]?.visitNo ?? "",
    doctorId: store.db.employees.find((e) => e.role === "แพทย์")?.id ?? "",
    date: todayISO(),
    diagnosis: "",
    soap: { subjective: "", objective: "", assessment: "", plan: "" },
    icd10: [],
    status: "draft",
  };
}

const icdText = ref("");

function startCreate() {
  Object.assign(form, blank(), { id: uid("mr"), soap: { subjective: "", objective: "", assessment: "", plan: "" } });
  icdText.value = "";
  open.value = true;
}
function startEdit(r: MedicalRecord) {
  Object.assign(form, JSON.parse(JSON.stringify(r)));
  icdText.value = r.icd10.join(", ");
  open.value = true;
}
function save() {
  form.icd10 = icdText.value.split(",").map((s) => s.trim()).filter(Boolean);
  const exists = store.db.medicalRecords.some((x) => x.id === form.id);
  if (exists) store.update("medicalRecords", form.id, JSON.parse(JSON.stringify(form)));
  else store.add("medicalRecords", JSON.parse(JSON.stringify(form)));
  open.value = false;
}
</script>

<template>
  <div>
    <div class="mb-4 flex justify-end">
      <button class="rounded-lg bg-his-700 px-4 py-2 text-sm text-white" @click="startCreate">+ บันทึกเวชระเบียน</button>
    </div>
    <div class="space-y-4">
      <article v-for="r in store.db.medicalRecords" :key="r.id" class="rounded-2xl border bg-white p-5 shadow-sm">
        <div class="flex flex-wrap items-start justify-between gap-2">
          <div>
            <div class="text-xs text-slate-500">{{ r.date }} · {{ r.visitNo }} · {{ r.status }}</div>
            <h2 class="text-lg font-semibold">{{ store.patientName(r.patientId) }}</h2>
            <div class="text-sm text-slate-600">แพทย์ {{ store.employeeName(r.doctorId) }}</div>
          </div>
          <div>
            <button class="text-sm text-his-800 hover:underline" @click="startEdit(r)">แก้ไข</button>
            <button class="ml-3 text-sm text-red-600 hover:underline" @click="store.remove('medicalRecords', r.id)">ลบ</button>
          </div>
        </div>
        <p class="mt-2 text-sm"><b>Dx:</b> {{ r.diagnosis }}</p>
        <p class="text-xs text-slate-500">ICD-10: {{ r.icd10.join(", ") }}</p>
        <div class="mt-3 grid gap-2 text-sm md:grid-cols-2">
          <div class="rounded-lg bg-slate-50 p-3"><b>S</b> {{ r.soap.subjective }}</div>
          <div class="rounded-lg bg-slate-50 p-3"><b>O</b> {{ r.soap.objective }}</div>
          <div class="rounded-lg bg-slate-50 p-3"><b>A</b> {{ r.soap.assessment }}</div>
          <div class="rounded-lg bg-slate-50 p-3"><b>P</b> {{ r.soap.plan }}</div>
        </div>
      </article>
    </div>

    <AppModal :open="open" title="เวชระเบียน SOAP" @close="open = false">
      <div class="grid gap-3 sm:grid-cols-2">
        <label class="text-sm">ผู้ป่วย
          <select v-model="form.patientId" class="mt-1 w-full rounded-md border px-3 py-2">
            <option v-for="p in store.db.patients" :key="p.id" :value="p.id">{{ p.hn }} {{ p.firstName }}</option>
          </select>
        </label>
        <label class="text-sm">แพทย์
          <select v-model="form.doctorId" class="mt-1 w-full rounded-md border px-3 py-2">
            <option v-for="e in store.db.employees.filter(x => x.role==='แพทย์')" :key="e.id" :value="e.id">{{ e.firstName }}</option>
          </select>
        </label>
        <label class="text-sm">Visit No<input v-model="form.visitNo" class="mt-1 w-full rounded-md border px-3 py-2" /></label>
        <label class="text-sm">วันที่<input type="date" v-model="form.date" class="mt-1 w-full rounded-md border px-3 py-2" /></label>
        <label class="text-sm sm:col-span-2">การวินิจฉัย<input v-model="form.diagnosis" class="mt-1 w-full rounded-md border px-3 py-2" /></label>
        <label class="text-sm sm:col-span-2">ICD-10<input v-model="icdText" class="mt-1 w-full rounded-md border px-3 py-2" placeholder="E11.9, I10" /></label>
        <label class="text-sm sm:col-span-2">S<textarea v-model="form.soap.subjective" class="mt-1 w-full rounded-md border px-3 py-2" rows="2" /></label>
        <label class="text-sm sm:col-span-2">O<textarea v-model="form.soap.objective" class="mt-1 w-full rounded-md border px-3 py-2" rows="2" /></label>
        <label class="text-sm sm:col-span-2">A<textarea v-model="form.soap.assessment" class="mt-1 w-full rounded-md border px-3 py-2" rows="2" /></label>
        <label class="text-sm sm:col-span-2">P<textarea v-model="form.soap.plan" class="mt-1 w-full rounded-md border px-3 py-2" rows="2" /></label>
        <label class="text-sm">สถานะ
          <select v-model="form.status" class="mt-1 w-full rounded-md border px-3 py-2">
            <option>draft</option><option>signed</option>
          </select>
        </label>
      </div>
      <div class="mt-5 flex justify-end">
        <button class="rounded-md bg-his-700 px-4 py-2 text-sm text-white" @click="save">บันทึก</button>
      </div>
    </AppModal>
  </div>
</template>
