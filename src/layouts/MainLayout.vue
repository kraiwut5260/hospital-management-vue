<script setup lang="ts">
import { computed } from "vue";
import { useRoute } from "vue-router";
import { useHospitalStore } from "../stores/hospital";

const route = useRoute();
const store = useHospitalStore();

const nav = [
  { to: "/", label: "แดชบอร์ด", en: "Dashboard", icon: "▣" },
  { to: "/patients", label: "ผู้ป่วย", en: "Patients", icon: "☺" },
  { to: "/appointments", label: "นัดหมาย", en: "Appointments", icon: "◷" },
  { to: "/queue", label: "คิว", en: "Queue", icon: "☰" },
  { to: "/check-in-out", label: "เช็คอิน/เอาท์", en: "Check In/Out", icon: "⇄" },
  { to: "/rooms", label: "ห้องตรวจ", en: "Treatment Rooms", icon: "▦" },
  { to: "/records", label: "เวชระเบียน", en: "Medical Records", icon: "▤" },
  { to: "/medications", label: "ยา", en: "Medications", icon: "✚" },
  { to: "/rights", label: "สิทธิผู้ป่วย", en: "Patient Rights", icon: "◆" },
  { to: "/employees", label: "พนักงาน", en: "Employees", icon: "♟" },
  { to: "/accounting", label: "บัญชี", en: "Accounting", icon: "฿" },
];

const title = computed(() => nav.find((n) => n.to === route.path) ?? nav[0]);
</script>

<template>
  <div class="min-h-screen bg-[#eef3f6] text-slate-800">
    <aside class="fixed inset-y-0 left-0 z-20 flex w-64 flex-col bg-his-900 text-white">
      <div class="border-b border-white/10 px-5 py-5">
        <div class="text-xs tracking-[0.2em] text-his-500">HOSPITAL HIS</div>
        <div class="mt-1 text-lg font-semibold">MediCare Hospital</div>
        <div class="text-xs text-white/60">ระบบบริหารโรงพยาบาล · JSON</div>
      </div>
      <nav class="flex-1 space-y-0.5 overflow-y-auto p-3">
        <router-link
          v-for="item in nav"
          :key="item.to"
          :to="item.to"
          class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-white/80 hover:bg-white/10"
          :class="route.path === item.to ? 'bg-his-700 text-white' : ''"
        >
          <span class="w-5 text-center opacity-80">{{ item.icon }}</span>
          <span>
            <span class="block font-medium">{{ item.label }}</span>
            <span class="block text-[11px] text-white/50">{{ item.en }}</span>
          </span>
        </router-link>
      </nav>
      <div class="space-y-2 border-t border-white/10 p-4 text-xs">
        <button class="w-full rounded-md bg-white/10 px-3 py-2 hover:bg-white/15" @click="store.exportJson()">
          ส่งออก JSON
        </button>
        <button class="w-full rounded-md bg-white/10 px-3 py-2 hover:bg-white/15" @click="store.resetToSeed()">
          รีเซ็ตข้อมูลตัวอย่าง
        </button>
      </div>
    </aside>

    <div class="ml-64">
      <header class="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white/90 px-8 py-4 backdrop-blur">
        <div>
          <h1 class="text-xl font-semibold text-his-900">{{ title.label }}</h1>
          <p class="text-xs text-slate-500">{{ title.en }} · ข้อมูลจาก public/data/*.json (แก้แล้วเก็บในเบราว์เซอร์)</p>
        </div>
        <div class="text-right text-sm">
          <div class="font-medium text-his-800">ผู้ดูแลระบบ</div>
          <div class="text-xs text-slate-500">19 ส.ค. 2026</div>
        </div>
      </header>
      <main class="p-8">
        <div v-if="!store.loaded" class="rounded-xl bg-white p-8 text-slate-500">กำลังโหลดข้อมูล JSON…</div>
        <div v-else-if="store.error" class="rounded-xl bg-red-50 p-8 text-red-700">{{ store.error }}</div>
        <router-view v-else />
      </main>
    </div>
  </div>
</template>
