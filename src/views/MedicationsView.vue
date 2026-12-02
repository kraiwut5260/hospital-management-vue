<script setup lang="ts">
import { computed, reactive, ref } from "vue";
import { useHospitalStore } from "../stores/hospital";
import AppModal from "../components/AppModal.vue";
import SearchInput from "../components/SearchInput.vue";
import type { Medication } from "../types";
import { money, uid } from "../lib";

const store = useHospitalStore();
const q = ref("");
const open = ref(false);
const form = reactive<Medication>(blank());

function blank(): Medication {
  return {
    id: "",
    code: "",
    name: "",
    category: "",
    unit: "tab",
    stock: 0,
    reorderLevel: 50,
    price: 0,
    expiry: "",
    status: "active",
  };
}

const rows = computed(() =>
  store.db.medications.filter((m) => `${m.code} ${m.name} ${m.category}`.toLowerCase().includes(q.value.toLowerCase())),
);

function startCreate() {
  Object.assign(form, blank(), { id: uid("med") });
  open.value = true;
}
function startEdit(m: Medication) {
  Object.assign(form, m);
  open.value = true;
}
function save() {
  form.status = form.stock <= form.reorderLevel ? "low" : "active";
  const exists = store.db.medications.some((x) => x.id === form.id);
  if (exists) store.update("medications", form.id, { ...form });
  else store.add("medications", { ...form });
  open.value = false;
}
</script>

<template>
  <div>
    <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
      <SearchInput v-model="q" placeholder="ค้นหายา / รหัส" />
      <button class="rounded-lg bg-his-700 px-4 py-2 text-sm text-white" @click="startCreate">+ รายการยา</button>
    </div>
    <div class="overflow-hidden rounded-2xl border bg-white shadow-sm">
      <table class="w-full text-left text-sm">
        <thead class="bg-slate-50 text-xs uppercase text-slate-500">
          <tr>
            <th class="px-4 py-3">รหัส</th>
            <th>ชื่อยา</th>
            <th>หมวด</th>
            <th>สต็อก</th>
            <th>จุดสั่งซื้อ</th>
            <th>ราคา</th>
            <th>หมดอายุ</th>
            <th>สถานะ</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="m in rows" :key="m.id" class="border-t" :class="m.stock <= m.reorderLevel ? 'bg-amber-50' : ''">
            <td class="px-4 py-3 font-medium">{{ m.code }}</td>
            <td>{{ m.name }}</td>
            <td>{{ m.category }}</td>
            <td>{{ m.stock }} {{ m.unit }}</td>
            <td>{{ m.reorderLevel }}</td>
            <td>{{ money(m.price) }}</td>
            <td>{{ m.expiry }}</td>
            <td>{{ m.status }}</td>
            <td class="px-4 text-right">
              <button class="text-his-700 hover:underline" @click="startEdit(m)">แก้ไข</button>
              <button class="ml-3 text-red-600 hover:underline" @click="store.remove('medications', m.id)">ลบ</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <AppModal :open="open" title="ยา" @close="open = false">
      <div class="grid gap-3 sm:grid-cols-2">
        <label class="text-sm">รหัส<input v-model="form.code" class="mt-1 w-full rounded-md border px-3 py-2" /></label>
        <label class="text-sm">หน่วย<input v-model="form.unit" class="mt-1 w-full rounded-md border px-3 py-2" /></label>
        <label class="text-sm sm:col-span-2">ชื่อยา<input v-model="form.name" class="mt-1 w-full rounded-md border px-3 py-2" /></label>
        <label class="text-sm">หมวด<input v-model="form.category" class="mt-1 w-full rounded-md border px-3 py-2" /></label>
        <label class="text-sm">ราคา<input type="number" step="0.01" v-model.number="form.price" class="mt-1 w-full rounded-md border px-3 py-2" /></label>
        <label class="text-sm">สต็อก<input type="number" v-model.number="form.stock" class="mt-1 w-full rounded-md border px-3 py-2" /></label>
        <label class="text-sm">จุดสั่งซื้อ<input type="number" v-model.number="form.reorderLevel" class="mt-1 w-full rounded-md border px-3 py-2" /></label>
        <label class="text-sm">หมดอายุ<input type="date" v-model="form.expiry" class="mt-1 w-full rounded-md border px-3 py-2" /></label>
      </div>
      <div class="mt-5 flex justify-end">
        <button class="rounded-md bg-his-700 px-4 py-2 text-sm text-white" @click="save">บันทึก</button>
      </div>
    </AppModal>
  </div>
</template>
