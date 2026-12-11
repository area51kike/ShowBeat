import type { RouteRecordRaw } from "vue-router";
import MainLayout from "@/layouts/MainLayout.vue";
import IndexPage from "@/pages/IndexPage.vue";
import ErrorNotFound from "@/pages/ErrorNotFound.vue";

const routes: RouteRecordRaw[] = [
  {
    path: "/",
    component: MainLayout,
    children: [
      {
        path: "",
        component: IndexPage
      }
    ]
  },
  {
    path: "/:catchAll(.*)*",
    component: ErrorNotFound
  }
];

export default routes;
