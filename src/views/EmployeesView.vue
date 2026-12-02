<script setup lang="ts">
import { computed, reactive, ref } from "vue";
import { useHospitalStore } from "../stores/hospital";
import AppModal from "../components/AppModal.vue";
import SearchInput from "../components/SearchInput.vue";
import type { Employee } from "../types";
import { todayISO, uid } from "../lib";

const store = useHospitalStore();
const q = ref("");
const open = ref(false);
const open1 = ref(false);

const form = reactive<Employee>(blank());
  const form2 = reactive<Employee>(blank());

function blank(): Employee {
  return {
    id: "",
    code: "",
    firstName: "",
    lastName: "",
    role: "พยาบาล",
    department: "OPD",
    licenseNo: "-",
    phone: "",
    email: "",
    shift: "เช้า",
    status: "active",
    hiredAt: todayISO(),
  };
}



function blank2(): Employee {
  return {
    id: "xxx",
    code: "xxx",
    firstName: "xxx",
    lastName: "xxxxx",
    role: "พยาบาล",
    department: "OPD",
    licenseNo: "-",
    phone: "",
    email: "xxxxxxx",
    shift: "เช้า",
    status: "active",
    hiredAt: todayISO(),
  };
}

const rows = computed(() =>
  store.db.employees.filter((e) =>
    `${e.code} ${e.firstName} ${e.lastName} ${e.role} ${e.department}`.toLowerCase().includes(q.value.toLowerCase()),
  ),
);



const rows2 = computed(() =>
  store.db.employees.filter((e) =>
    `${e.code} ${e.firstName} ${e.lastName} ${e.role} ${e.department}`.toLowerCase().includes(q.value.toLowerCase()),
  ),
);



function startCreate1() {
  Object.assign(form2, blank2(), { id: uid("emp") });
  open1.value = true;
}
function startCreate() {
  Object.assign(form, blank(), { id: uid("emp") });
  open.value = true;
}
function startEdit(e: Employee) {
  Object.assign(form, e);
  open.value = true;
}


function startEdit2(e: Employee) {
  Object.assign(form2, e);
  open1.value = true;
}

function save() {
  const exists = store.db.employees.some((x) => x.id === form.id);
  if (exists) store.update("employees", form.id, { ...form });
  else store.add("employees", { ...form });
  open.value = false;
  open1.value = false;
}



function sav2() {
  const exists = store.db.employees.some((x) => x.id === form2.id);
  if (exists) store.update("employees", form2.id, { ...form2 });
  else store.add("employees", { ...form });
  open.value = false;
  open1.value = false;
}
</script>

<template>
  <div>
    <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
      <SearchInput v-model="q" placeholder="ค้นหาพนักงาน / แผนก / บทบาท" />
      <button class="rounded-lg bg-his-700 px-4 py-2 text-sm text-white" @click="startCreate">+ พนักงาน</button>
      <button class="rounded-lg bg-his-700 px-4 py-2 text-sm text-white" @click="startCreate1">+ พนักงาน2</button>
    </div>
    <div class="overflow-hidden rounded-2xl border bg-white shadow-sm">
      <table class="w-full text-left text-sm">
        <thead class="bg-slate-50 text-xs uppercase text-slate-500">
          <tr>
            <th class="px-4 py-3">รหัส</th>
            <th>ชื่อ</th>
            <th>บทบาท</th>
            <th>แผนก</th>
            <th>ใบประกอบ</th>
            <th>กะ</th>
            <th>สถานะ</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="e in rows" :key="e.id" class="border-t">
            <td class="px-4 py-3 font-medium">{{ e.code }}</td>
            <td>{{ e.firstName }} {{ e.lastName }}</td>
            <td>{{ e.role }}</td>
            <td>{{ e.department }}</td>
            <td>{{ e.licenseNo }}</td>
            <td>{{ e.shift }}</td>
            <td>{{ e.status }}</td>
            <td class="px-4 text-right">
              <button class="text-his-700 hover:underline" @click="startEdit(e)">แก้ไข</button>
              <button class="ml-3 text-red-600 hover:underline" @click="store.remove('employees', e.id)">ลบ</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

<div  >

    <div class="overflow-hidden rounded-2xl border bg-white shadow-sm">
      <table class="w-full text-left text-sm">
        <thead class="bg-slate-50 text-xs uppercase text-slate-500">
          <tr>
            <th class="px-4 py-3">รหัส2</th>
            <th>ชื่อ2</th>
            <th>บทบาท2</th>
            <th>แผนก2</th>
            <th>ใบประกอบ2</th>
            <th>กะ2</th>
            <th>สถานะ2</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="e in rows2" :key="e.id" class="border-t">
            <td class="px-4 py-3 font-medium">{{ e.code }}</td>
            <td>{{ e.firstName }} {{ e.lastName }}</td>
            <td>{{ e.role }}</td>
            <td>{{ e.department }}</td>
            <td>{{ e.licenseNo }}</td>
            <td>{{ e.shift }}</td>
            <td>{{ e.status }}</td>
            <td class="px-4 text-right">
              <button class="text-his-700 hover:underline" @click="startEdit2(e)">แก้ไข</button>
              <button class="ml-3 text-red-600 hover:underline" @click="store.remove('employees', e.id)">ลบ</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
</div>
    <AppModal :open="open" title="พนักงาน" @close="open = false">
      <div class="grid gap-3 sm:grid-cols-2">
        <label class="text-sm">รหัส<input v-model="form.code" class="mt-1 w-full rounded-md border px-3 py-2" /></label>
        <label class="text-sm">บทบาท<input v-model="form.role" class="mt-1 w-full rounded-md border px-3 py-2" /></label>
        <label class="text-sm">ชื่อ<input v-model="form.firstName" class="mt-1 w-full rounded-md border px-3 py-2" /></label>
        <label class="text-sm">นามสกุล<input v-model="form.lastName" class="mt-1 w-full rounded-md border px-3 py-2" /></label>
        <label class="text-sm">แผนก<input v-model="form.department" class="mt-1 w-full rounded-md border px-3 py-2" /></label>
        <label class="text-sm">ใบประกอบ<input v-model="form.licenseNo" class="mt-1 w-full rounded-md border px-3 py-2" /></label>
        <label class="text-sm">โทร<input v-model="form.phone" class="mt-1 w-full rounded-md border px-3 py-2" /></label>
        <label class="text-sm">อีเมล<input v-model="form.email" class="mt-1 w-full rounded-md border px-3 py-2" /></label>
        <label class="text-sm">กะ
          <select v-model="form.shift" class="mt-1 w-full rounded-md border px-3 py-2">
            <option>เช้า</option><option>บ่าย</option><option>ดึก</option>
          </select>
        </label>
        <label class="text-sm">สถานะ
          <select v-model="form.status" class="mt-1 w-full rounded-md border px-3 py-2">
            <option>active</option><option>leave</option><option>inactive</option>
          </select>
        </label>
      </div>
      <div class="mt-5 flex justify-end">
        <button class="rounded-md bg-his-700 px-4 py-2 text-sm text-white" @click="save">บันทึก</button>
      </div>
    </AppModal>



    <AppModal :open="open1" title="พนักงาน" @close="open1 = false">
      <div class="grid gap-3 sm:grid-cols-2">
        <label class="text-sm">รหัส<input v-model="form2.code" class="mt-1 w-full rounded-md border px-3 py-2" /></label>
        <label class="text-sm">บทบาท<input v-model="form2.role" class="mt-1 w-full rounded-md border px-3 py-2" /></label>
        <label class="text-sm">ชื่อ<input v-model="form2.firstName" class="mt-1 w-full rounded-md border px-3 py-2" /></label>
        <label class="text-sm">นามสกุล<input v-model="form2.lastName" class="mt-1 w-full rounded-md border px-3 py-2" /></label>
        <label class="text-sm">แผนก<input v-model="form2.department" class="mt-1 w-full rounded-md border px-3 py-2" /></label>
        <label class="text-sm">ใบประกอบ<input v-model="form2.licenseNo" class="mt-1 w-full rounded-md border px-3 py-2" /></label>
        <label class="text-sm">โทร<input v-model="form2.phone" class="mt-1 w-full rounded-md border px-3 py-2" /></label>
        <label class="text-sm">อีเมล<input v-model="form2.email" class="mt-1 w-full rounded-md border px-3 py-2" /></label>
        <label class="text-sm">กะ
          <select v-model="form2.shift" class="mt-1 w-full rounded-md border px-3 py-2">
            <option>เช้า</option><option>บ่าย</option><option>ดึก</option>
          </select>
        </label>
        <label class="text-sm">สถานะ
          <select v-model="form2.status" class="mt-1 w-full rounded-md border px-3 py-2">
            <option>active</option><option>leave</option><option>inactive</option>
          </select>
        </label>
      </div>
      <div class="mt-5 flex justify-end">
        <button class="rounded-md bg-his-700 px-4 py-2 text-sm text-white" @click="save">บันทึก</button>
      </div>
    </AppModal>
  </div>
</template>
