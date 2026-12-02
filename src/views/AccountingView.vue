<script setup lang="ts">
import { computed, reactive, ref } from "vue";
import { useHospitalStore } from "../stores/hospital";
import AppModal from "../components/AppModal.vue";
import StatCard from "../components/StatCard.vue";
import type { AccountDoc } from "../types";
import { accountTotal, money, todayISO, uid } from "../lib";

const store = useHospitalStore();
const open = ref(false);
const form = reactive<AccountDoc>(blank());
const itemsText = ref("ค่าแพทย์,400");

function blank(): AccountDoc {
  return {
    id: "",
    docNo: "",
    type: "invoice",
    patientId: store.db.patients[0]?.id ?? null,
    visitNo: "",
    date: todayISO(),
    items: [{ name: "ค่าแพทย์", amount: 400 }],
    discount: 0,
    paid: 0,
    method: "เงินสด",
    status: "pending",
    rightId: store.db.patientRights[0]?.id ?? null,
  };
}

const invoices = computed(() => store.db.accounting.filter((a) => a.type === "invoice"));
const expenses = computed(() => store.db.accounting.filter((a) => a.type === "expense"));
const revenue = computed(() => invoices.value.reduce((s, d) => s + accountTotal(d.items, d.discount), 0));
const expenseSum = computed(() => expenses.value.reduce((s, d) => s + accountTotal(d.items, d.discount), 0));

function startCreate(type: AccountDoc["type"]) {
  Object.assign(form, blank(), {
    id: uid("acc"),
    type,
    patientId: type === "invoice" ? store.db.patients[0]?.id ?? null : null,
    docNo: `${type === "invoice" ? "INV" : "EXP"}-${Date.now().toString().slice(-8)}`,
  });
  itemsText.value = "รายการ,0";
  open.value = true;
}
function startEdit(d: AccountDoc) {
  Object.assign(form, JSON.parse(JSON.stringify(d)));
  itemsText.value = d.items.map((i) => `${i.name},${i.amount}`).join("\n");
  open.value = true;
}
function save() {
  form.items = itemsText.value
    .split("\n")
    .map((line) => {
      const [name, amount] = line.split(",");
      return { name: (name || "").trim(), amount: Number(amount || 0) };
    })
    .filter((i) => i.name);
  const exists = store.db.accounting.some((x) => x.id === form.id);
  if (exists) store.update("accounting", form.id, JSON.parse(JSON.stringify(form)));
  else store.add("accounting", JSON.parse(JSON.stringify(form)));
  open.value = false;
}
</script>

<template>
  <div class="space-y-6">
    <div class="grid gap-4 sm:grid-cols-3">
      <StatCard title="รายรับ (ใบแจ้งหนี้)" :value="money(revenue)" tone="ok" />
      <StatCard title="รายจ่าย" :value="money(expenseSum)" tone="warn" />
      <StatCard title="กำไรขั้นต้น" :value="money(revenue - expenseSum)" />
    </div>
    <div class="flex gap-2">
      <button class="rounded-lg bg-his-700 px-4 py-2 text-sm text-white" @click="startCreate('invoice')">+ ใบแจ้งหนี้</button>
      <button class="rounded-lg border border-his-700 px-4 py-2 text-sm text-his-800" @click="startCreate('expense')">+ รายจ่าย</button>
    </div>

    <section class="rounded-2xl border bg-white p-5 shadow-sm">
      <h2 class="mb-3 font-semibold">ใบแจ้งหนี้ / รับชำระ</h2>
      <table class="w-full text-left text-sm">
        <thead class="text-xs uppercase text-slate-500">
          <tr>
            <th class="py-2">เลขที่</th>
            <th>วันที่</th>
            <th>ผู้ป่วย</th>
            <th>สิทธิ</th>
            <th>ยอดสุทธิ</th>
            <th>ชำระแล้ว</th>
            <th>สถานะ</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="d in invoices" :key="d.id" class="border-t">
            <td class="py-2 font-medium">{{ d.docNo }}</td>
            <td>{{ d.date }}</td>
            <td>{{ d.patientId ? store.patientName(d.patientId) : "-" }}</td>
            <td>{{ d.rightId ? store.rightName(d.rightId) : "-" }}</td>
            <td>{{ money(accountTotal(d.items, d.discount)) }}</td>
            <td>{{ money(d.paid) }}</td>
            <td>{{ d.status }}</td>
            <td class="text-right">
              <button class="text-his-700 hover:underline" @click="startEdit(d)">แก้ไข</button>
              <button class="ml-3 text-red-600 hover:underline" @click="store.remove('accounting', d.id)">ลบ</button>
            </td>
          </tr>
        </tbody>
      </table>
    </section>

    <section class="rounded-2xl border bg-white p-5 shadow-sm">
      <h2 class="mb-3 font-semibold">รายจ่าย</h2>
      <div v-for="d in expenses" :key="d.id" class="flex justify-between border-t py-2 text-sm">
        <span>{{ d.docNo }} · {{ d.date }} · {{ d.items[0]?.name }}</span>
        <span>
          {{ money(accountTotal(d.items, d.discount)) }}
          <button class="ml-3 text-his-700 hover:underline" @click="startEdit(d)">แก้ไข</button>
        </span>
      </div>
    </section>

    <AppModal :open="open" :title="form.type === 'invoice' ? 'ใบแจ้งหนี้' : 'รายจ่าย'" @close="open = false">
      <div class="grid gap-3 sm:grid-cols-2">
        <label class="text-sm">เลขที่<input v-model="form.docNo" class="mt-1 w-full rounded-md border px-3 py-2" /></label>
        <label class="text-sm">วันที่<input type="date" v-model="form.date" class="mt-1 w-full rounded-md border px-3 py-2" /></label>
        <label v-if="form.type === 'invoice'" class="text-sm">ผู้ป่วย
          <select v-model="form.patientId" class="mt-1 w-full rounded-md border px-3 py-2">
            <option :value="null">-</option>
            <option v-for="p in store.db.patients" :key="p.id" :value="p.id">{{ p.firstName }} {{ p.lastName }}</option>
          </select>
        </label>
        <label v-if="form.type === 'invoice'" class="text-sm">สิทธิ
          <select v-model="form.rightId" class="mt-1 w-full rounded-md border px-3 py-2">
            <option :value="null">-</option>
            <option v-for="r in store.db.patientRights" :key="r.id" :value="r.id">{{ r.name }}</option>
          </select>
        </label>
        <label class="text-sm sm:col-span-2">รายการ (ชื่อ,จำนวน บรรทัดละ 1)
          <textarea v-model="itemsText" rows="4" class="mt-1 w-full rounded-md border px-3 py-2 font-mono text-xs" />
        </label>
        <label class="text-sm">ส่วนลด<input type="number" v-model.number="form.discount" class="mt-1 w-full rounded-md border px-3 py-2" /></label>
        <label class="text-sm">ชำระแล้ว<input type="number" v-model.number="form.paid" class="mt-1 w-full rounded-md border px-3 py-2" /></label>
        <label class="text-sm">วิธีชำระ<input v-model="form.method" class="mt-1 w-full rounded-md border px-3 py-2" /></label>
        <label class="text-sm">สถานะ
          <select v-model="form.status" class="mt-1 w-full rounded-md border px-3 py-2">
            <option>pending</option><option>paid</option><option>void</option>
          </select>
        </label>
      </div>
      <div class="mt-5 flex justify-end">
        <button class="rounded-md bg-his-700 px-4 py-2 text-sm text-white" @click="save">บันทึก</button>
      </div>
    </AppModal>
  </div>
</template>
