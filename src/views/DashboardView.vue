<script setup lang="ts">
import { computed } from "vue";
import { useHospitalStore } from "../stores/hospital";
import StatCard from "../components/StatCard.vue";
import { money } from "../lib";

const store = useHospitalStore();
const k = computed(() => store.kpis);

const deptQueue = computed(() => {
  const map: Record<string, number> = {};
  for (const q of store.db.queue) {
    if (q.status === "waiting" || q.status === "called") {
      map[q.department] = (map[q.department] || 0) + 1;
    }
  }
  const max = Math.max(1, ...Object.values(map));
  return Object.entries(map).map(([name, count]) => ({ name, count, pct: (count / max) * 100 }));
});

const todayAppts = computed(() =>
  store.db.appointments
    .filter((a) => a.date === new Date().toISOString().slice(0, 10))
    .sort((a, b) => a.time.localeCompare(b.time)),
);
</script>

<template>
  <div class="space-y-6">
    <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard title="ผู้ป่วยในระบบ" :value="k.patients" hint="ทะเบียนทั้งหมด" />
      <StatCard title="นัดหมายวันนี้" :value="k.apptToday" hint="Appointments" />
      <StatCard title="คิวรอเรียก" :value="k.waiting" hint="Queue waiting" tone="warn" />
      <StatCard title="กำลังอยู่ใน รพ." :value="k.visitsOpen" hint="Check-in ยังไม่ออก" />
      <StatCard title="รายรับวันนี้" :value="money(k.revenue)" hint="ใบแจ้งหนี้วันนี้" tone="ok" />
      <StatCard title="ยาใกล้หมด" :value="k.lowMeds" hint="ต่ำกว่าจุดสั่งซื้อ" :tone="k.lowMeds ? 'warn' : 'ok'" />
      <StatCard title="ห้องไม่ว่าง" :value="`${k.busyRooms}/${k.rooms}`" hint="Treatment rooms" />
      <StatCard title="ค่าใช้จ่ายสะสม" :value="money(k.expenseSum)" hint="Expenses" />
    </div>

    <div class="grid gap-6 lg:grid-cols-2">
      <section class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 class="mb-4 font-semibold text-his-900">คิวตามแผนก</h2>
        <div v-if="!deptQueue.length" class="text-sm text-slate-500">ไม่มีคิวรอ</div>
        <div v-for="d in deptQueue" :key="d.name" class="mb-3">
          <div class="mb-1 flex justify-between text-sm">
            <span>{{ d.name }}</span>
            <span class="text-slate-500">{{ d.count }}</span>
          </div>
          <div class="h-2 overflow-hidden rounded-full bg-slate-100">
            <div class="h-full rounded-full bg-his-600" :style="{ width: d.pct + '%' }" />
          </div>
        </div>
      </section>

      <section class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 class="mb-4 font-semibold text-his-900">ตารางนัดวันนี้</h2>
        <table class="w-full text-left text-sm">
          <thead class="text-xs uppercase text-slate-500">
            <tr>
              <th class="py-2">เวลา</th>
              <th>ผู้ป่วย</th>
              <th>แพทย์</th>
              <th>สถานะ</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="a in todayAppts" :key="a.id" class="border-t">
              <td class="py-2 font-medium">{{ a.time }}</td>
              <td>{{ store.patientName(a.patientId) }}</td>
              <td>{{ store.employeeName(a.doctorId) }}</td>
              <td>
                <span class="rounded-full bg-his-50 px-2 py-0.5 text-xs text-his-800">{{ a.status }}</span>
              </td>
            </tr>
          </tbody>
        </table>
      </section>
    </div>
  </div>
</template>
