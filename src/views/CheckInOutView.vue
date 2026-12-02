<script setup lang="ts">
import { computed, reactive, ref } from "vue";
import { useHospitalStore } from "../stores/hospital";
import AppModal from "../components/AppModal.vue";
import type { CheckInOut } from "../types";
import { uid } from "../lib";

const store = useHospitalStore();
const open = ref(false);
const form = reactive<CheckInOut>(blank());

function blank(): CheckInOut {
  return {
    id: "",
    visitNo: "",
    patientId: store.db.patients[0]?.id ?? "",
    appointmentId: store.db.appointments[0]?.id ?? "",
    type: "OPD",
    checkInAt: new Date().toISOString().slice(0, 19),
    checkOutAt: null,
    checkInBy: store.db.employees.find((e) => e.role.includes("เวชระเบียน") || e.role.includes("พยาบาล"))?.id ?? store.db.employees[0]?.id ?? "",
    roomId: store.db.treatmentRooms[0]?.id ?? "",
    status: "in-hospital",
    note: "",
  };
}

const openVisits = computed(() => store.db.checkInOut.filter((v) => v.status === "in-hospital"));
const closed = computed(() => store.db.checkInOut.filter((v) => v.status !== "in-hospital"));

function startCreate() {
  const n = String(store.db.checkInOut.length + 1).padStart(3, "0");
  Object.assign(form, blank(), { id: uid("cio"), visitNo: `VN-${new Date().toISOString().slice(2, 10).replace(/-/g, "")}-${n}` });
  open.value = true;
}
function save() {
  const exists = store.db.checkInOut.some((x) => x.id === form.id);
  if (exists) store.update("checkInOut", form.id, { ...form });
  else store.add("checkInOut", { ...form });
  open.value = false;
}
function checkout(v: CheckInOut) {
  store.update("checkInOut", v.id, { status: "discharged", checkOutAt: new Date().toISOString().slice(0, 19) });
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex justify-end">
      <button class="rounded-lg bg-his-700 px-4 py-2 text-sm text-white" @click="startCreate">+ เช็คอิน</button>
    </div>
    <section class="rounded-2xl border bg-white p-5 shadow-sm">
      <h2 class="mb-3 font-semibold">อยู่ในโรงพยาบาล</h2>
      <table class="w-full text-left text-sm">
        <thead class="text-xs uppercase text-slate-500">
          <tr>
            <th class="py-2">Visit</th>
            <th>ผู้ป่วย</th>
            <th>ประเภท</th>
            <th>เช็คอิน</th>
            <th>ห้อง</th>
            <th>หมายเหตุ</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="v in openVisits" :key="v.id" class="border-t">
            <td class="py-2 font-medium">{{ v.visitNo }}</td>
            <td>{{ store.patientName(v.patientId) }}</td>
            <td>{{ v.type }}</td>
            <td>{{ v.checkInAt.replace("T", " ") }}</td>
            <td>{{ store.roomName(v.roomId) }}</td>
            <td>{{ v.note }}</td>
            <td>
              <button class="rounded-md bg-emerald-700 px-3 py-1 text-xs text-white" @click="checkout(v)">เช็คเอาท์</button>
            </td>
          </tr>
        </tbody>
      </table>
    </section>
    <section class="rounded-2xl border bg-white p-5 shadow-sm">
      <h2 class="mb-3 font-semibold">จำหน่ายแล้ว</h2>
      <div v-for="v in closed" :key="v.id" class="border-t py-2 text-sm">
        {{ v.visitNo }} · {{ store.patientName(v.patientId) }} · ออก {{ v.checkOutAt?.replace("T", " ") }}
      </div>
    </section>


      <section class="rounded-2xl border bg-white p-5 shadow-sm">
      <h2 class="mb-3 font-semibold">จำหน่ายแล้ว2</h2>
      <div v-for="v in closed" :key="v.id" class="border-t py-2 text-sm">
        {{ v.visitNo }} · {{ store.patientName1(v.patientId) }} · ออก {{ v.checkOutAt?.replace("T", " ") }}
      </div>
    </section>

      <section class="rounded-2xl border bg-white p-5 shadow-sm">
      <h2 class="mb-3 font-semibold">จำหน่ายแล้ว3</h2>
      <div v-for="v in closed" :key="v.id" class="border-t py-2 text-sm">
        {{ v.visitNo }} · {{ store.patientName2(v.patientId) }} · ออก {{ v.checkOutAt?.replace("T", " ") }}
      </div>
    </section>

    <AppModal :open="open" title="เช็คอิน" @close="open = false">
      <div class="grid gap-3 sm:grid-cols-2">
        <label class="text-sm">Visit No<input v-model="form.visitNo" class="mt-1 w-full rounded-md border px-3 py-2" /></label>
        <label class="text-sm">ประเภท
          <select v-model="form.type" class="mt-1 w-full rounded-md border px-3 py-2">
            <option>OPD</option><option>ER</option><option>IPD</option>
          </select>
        </label>
        <label class="text-sm">ผู้ป่วย
          <select v-model="form.patientId" class="mt-1 w-full rounded-md border px-3 py-2">
            <option v-for="p in store.db.patients" :key="p.id" :value="p.id">{{ p.hn }} {{ p.firstName }}</option>
          </select>
        </label>
        <label class="text-sm">ห้อง
          <select v-model="form.roomId" class="mt-1 w-full rounded-md border px-3 py-2">
            <option v-for="r in store.db.treatmentRooms" :key="r.id" :value="r.id">{{ r.name }}</option>
          </select>
        </label>
        <label class="text-sm sm:col-span-2">หมายเหตุ<input v-model="form.note" class="mt-1 w-full rounded-md border px-3 py-2" /></label>
      </div>
      <div class="mt-5 flex justify-end">
        <button class="rounded-md bg-his-700 px-4 py-2 text-sm text-white" @click="save">บันทึก</button>
      </div>
    </AppModal>
  </div>
</template>
