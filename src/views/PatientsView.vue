<script setup lang="ts">
import { computed, reactive, ref } from "vue";
import { useHospitalStore } from "../stores/hospital";
import AppModal from "../components/AppModal.vue";
import SearchInput from "../components/SearchInput.vue";
import type { Patient } from "../types";
import { ageFromBirth, todayISO, uid } from "../lib";

const store = useHospitalStore();
const q = ref("");
const open = ref(false);
const form = reactive<Patient>(blank());

function blank(): Patient {
  return {
    id: "",
    hn: "",
    firstName: "",
    lastName: "",
    gender: "ชาย",
    birthDate: "",
    phone: "",
    address: "",
    bloodType: "O+",
    allergy: "ไม่มี",
    rightId: store.db.patientRights[0]?.id ?? "",
    status: "active",
    registeredAt: todayISO(),
  };
}

const rows = computed(() =>
  store.db.patients.filter((p) => {
    const s = `${p.hn} ${p.firstName} ${p.lastName} ${p.phone}`.toLowerCase();
    return s.includes(q.value.toLowerCase());
  }),
);

function startCreate() {
  Object.assign(form, blank(), { id: uid("pt"), hn: `HN${Date.now().toString().slice(-6)}` });
  open.value = true;
}

function startEdit(p: Patient) {
  Object.assign(form, p);
  open.value = true;
}

function save() {
  const exists = store.db.patients.some((p) => p.id === form.id);
  if (exists) store.update("patients", form.id, { ...form });
  else store.add("patients", { ...form });
  open.value = false;
}
</script>

<template>
  <div>
    <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
      <SearchInput v-model="q" placeholder="ค้นหา HN / ชื่อ / โทร" />
      <button class="rounded-lg bg-his-700 px-4 py-2 text-sm text-white hover:bg-his-800" @click="startCreate">
        + ลงทะเบียนผู้ป่วย
      </button>
    </div>
    <div class="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <table class="w-full text-left text-sm">
        <thead class="bg-slate-50 text-xs uppercase text-slate-500">
          <tr>
            <th class="px-4 py-3">HN</th>
            <th>ชื่อ-สกุล</th>
            <th>อายุ</th>
            <th>กรุ๊ปเลือด</th>
            <th>แพ้ยา</th>
            <th>สิทธิ</th>
            <th>สถานะ</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="p in rows" :key="p.id" class="border-t">
            <td class="px-4 py-3 font-medium text-his-800">{{ p.hn }}</td>
            <td>{{ p.firstName }} {{ p.lastName }}</td>
            <td>{{ ageFromBirth(p.birthDate) }}</td>
            <td>{{ p.bloodType }}</td>
            <td>{{ p.allergy }}</td>
            <td>{{ store.rightName(p.rightId) }}</td>
            <td>{{ p.status }}</td>
            <td class="px-4 text-right">
              <button class="text-his-700 hover:underline" @click="startEdit(p)">แก้ไข</button>
              <button class="ml-3 text-red-600 hover:underline" @click="store.remove('patients', p.id)">ลบ</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <AppModal :open="open" :title="form.firstName ? 'แก้ไขผู้ป่วย' : 'ลงทะเบียนผู้ป่วย'" @close="open = false">
      <div class="grid gap-3 sm:grid-cols-2">
        <label class="text-sm">HN<input v-model="form.hn" class="mt-1 w-full rounded-md border px-3 py-2" /></label>
        <label class="text-sm">สิทธิ
          <select v-model="form.rightId" class="mt-1 w-full rounded-md border px-3 py-2">
            <option v-for="r in store.db.patientRights" :key="r.id" :value="r.id">{{ r.name }}</option>
          </select>
        </label>
        <label class="text-sm">ชื่อ<input v-model="form.firstName" class="mt-1 w-full rounded-md border px-3 py-2" /></label>
        <label class="text-sm">นามสกุล<input v-model="form.lastName" class="mt-1 w-full rounded-md border px-3 py-2" /></label>
        <label class="text-sm">เพศ
          <select v-model="form.gender" class="mt-1 w-full rounded-md border px-3 py-2">
            <option>ชาย</option><option>หญิง</option>
          </select>
        </label>
        <label class="text-sm">วันเกิด<input type="date" v-model="form.birthDate" class="mt-1 w-full rounded-md border px-3 py-2" /></label>
        <label class="text-sm">โทร<input v-model="form.phone" class="mt-1 w-full rounded-md border px-3 py-2" /></label>
        <label class="text-sm">กรุ๊ปเลือด<input v-model="form.bloodType" class="mt-1 w-full rounded-md border px-3 py-2" /></label>
        <label class="text-sm sm:col-span-2">ที่อยู่<input v-model="form.address" class="mt-1 w-full rounded-md border px-3 py-2" /></label>
        <label class="text-sm">แพ้ยา<input v-model="form.allergy" class="mt-1 w-full rounded-md border px-3 py-2" /></label>
        <label class="text-sm">สถานะ
          <select v-model="form.status" class="mt-1 w-full rounded-md border px-3 py-2">
            <option value="active">active</option>
            <option value="inactive">inactive</option>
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
