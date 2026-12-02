import { createRouter, createWebHistory } from "vue-router";
import MainLayout from "../layouts/MainLayout.vue";

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: "/",
      component: MainLayout,
      children: [
        { path: "", name: "dashboard", component: () => import("../views/DashboardView.vue") },
        { path: "patients", name: "patients", component: () => import("../views/PatientsView.vue") },
        { path: "appointments", name: "appointments", component: () => import("../views/AppointmentsView.vue") },
        { path: "queue", name: "queue", component: () => import("../views/QueueView.vue") },
        { path: "check-in-out", name: "checkInOut", component: () => import("../views/CheckInOutView.vue") },
        { path: "rooms", name: "rooms", component: () => import("../views/TreatmentRoomsView.vue") },
        { path: "records", name: "records", component: () => import("../views/MedicalRecordsView.vue") },
        { path: "medications", name: "medications", component: () => import("../views/MedicationsView.vue") },
        { path: "rights", name: "rights", component: () => import("../views/PatientRightsView.vue") },
        { path: "employees", name: "employees", component: () => import("../views/EmployeesView.vue") },
        { path: "accounting", name: "accounting", component: () => import("../views/AccountingView.vue") },
      ],
    },
  ],
});

export default router;
