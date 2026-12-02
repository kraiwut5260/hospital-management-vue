<script setup lang="ts">
import { computed, reactive, ref } from "vue";
import { useHospitalStore } from "../stores/hospital";
import AppModal from "../components/AppModal.vue";
import type { QueueTicket } from "../types";
import { uid } from "../lib";

const store = useHospitalStore();
const open = ref(false);
const form = reactive<QueueTicket>(blank());

function blank(): QueueTicket {
  return {
    id: "",
    ticket: "",
    patientId: store.db.patients[0]?.id ?? "",
    appointmentId: store.db.appointments[0]?.id ?? "",
    department: "อายุรกรรม",
    roomId: store.db.treatmentRooms[0]?.id ?? "",
    priority: "ปกติ",
    status: "waiting",
    issuedAt: new Date().toISOString().slice(0, 19),
    calledAt: null,
  };
}

const waiting = computed(() => store.db.queue.filter((q) => q.status === "waiting"));
const active = computed(() => store.db.queue.filter((q) => q.status === "called" || q.status === "in-service"));
const done = computed(() => store.db.queue.filter((q) => q.status === "done"));

function startCreate() {
  Object.assign(form, blank(), { id: uid("q"), ticket: `A-${String(store.db.queue.length + 10).padStart(3, "0")}` });
  open.value = true;
}
function save() {
  const exists = store.db.queue.some((x) => x.id === form.id);
  if (exists) store.update("queue", form.id, { ...form });
  else store.add("queue", { ...form });
  open.value = false;
}
function callQ(q: QueueTicket) {
  store.update("queue", q.id, { status: "called", calledAt: new Date().toISOString().slice(0, 19) });
}
function serve(q: QueueTicket) {
  store.update("queue", q.id, { status: "in-service" });
}
function finish(q: QueueTicket) {
  store.update("queue", q.id, { status: "done" });
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex justify-end">
      <button class="rounded-lg bg-his-700 px-4 py-2 text-sm text-white" @click="startCreate">+ ออกบัตรคิว</button>
    </div>
    <div class="grid gap-4 lg:grid-cols-3">
      <section class="rounded-2xl border bg-white p-4 shadow-sm">
        <h2 class="mb-3 font-semibold text-his-900">รอเรียก ({{ waiting.length }})</h2>
        <div v-for="q in waiting" :key="q.id" class="mb-3 rounded-xl border p-3">
          <div class="text-2xl font-bold text-his-800">{{ q.ticket }}</div>
          <div class="text-sm">{{ store.patientName(q.patientId) }}</div>
          <div class="text-xs text-slate-500">{{ q.department }} · {{ q.priority }}</div>
          <button class="mt-2 rounded-md bg-his-700 px-3 py-1 text-xs text-white" @click="callQ(q)">เรียกคิว</button>
        </div>
      </section>
      <section class="rounded-2xl border bg-white p-4 shadow-sm">
        <h2 class="mb-3 font-semibold text-his-900">กำลังบริการ</h2>
        <div v-for="q in active" :key="q.id" class="mb-3 rounded-xl border border-amber-200 bg-amber-50 p-3">
          <div class="text-2xl font-bold">{{ q.ticket }}</div>
          <div class="text-sm">{{ store.patientName(q.patientId) }}</div>
          <div class="text-xs">{{ store.roomName(q.roomId) }} · {{ q.status }}</div>
          <div class="mt-2 flex gap-2">
            <button class="rounded-md bg-amber-600 px-3 py-1 text-xs text-white" @click="serve(q)">เข้าห้อง</button>
            <button class="rounded-md bg-emerald-700 px-3 py-1 text-xs text-white" @click="finish(q)">เสร็จสิ้น</button>
          </div>
        </div>
      </section>
      <section class="rounded-2xl border bg-white p-4 shadow-sm">
        <h2 class="mb-3 font-semibold text-his-900">เสร็จแล้ว</h2>
        <div v-for="q in done" :key="q.id" class="mb-2 text-sm text-slate-600">
          {{ q.ticket }} — {{ store.patientName(q.patientId) }}
        </div>
      </section>
    </div>

    <AppModal :open="open" title="ออกบัตรคิว" @close="open = false">
      <div class="grid gap-3 sm:grid-cols-2">
        <label class="text-sm">เลขคิว<input v-model="form.ticket" class="mt-1 w-full rounded-md border px-3 py-2" /></label>
        <label class="text-sm">ความเร่งด่วน
          <select v-model="form.priority" class="mt-1 w-full rounded-md border px-3 py-2">
            <option>ปกติ</option><option>ด่วน</option><option>ฉุกเฉิน</option>
          </select>
        </label>
        <label class="text-sm">ผู้ป่วย
          <select v-model="form.patientId" class="mt-1 w-full rounded-md border px-3 py-2">
            <option v-for="p in store.db.patients" :key="p.id" :value="p.id">{{ p.firstName }} {{ p.lastName }}</option>
          </select>
        </label>
        <label class="text-sm">แผนก<input v-model="form.department" class="mt-1 w-full rounded-md border px-3 py-2" /></label>
        <label class="text-sm sm:col-span-2">ห้อง
          <select v-model="form.roomId" class="mt-1 w-full rounded-md border px-3 py-2">
            <option v-for="r in store.db.treatmentRooms" :key="r.id" :value="r.id">{{ r.name }}</option>
          </select>
        </label>
      </div>
      <div class="mt-5 flex justify-end">
        <button class="rounded-md bg-his-700 px-4 py-2 text-sm text-white" @click="save">บันทึก</button>
      </div>
    </AppModal>
  </div>
</template>
