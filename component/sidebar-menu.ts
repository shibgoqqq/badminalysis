import {
  Activity,
  BadgeDollarSign,
  BookCopy,
  BookUser,
  Calendar,
  Home,
  Landmark,
  Search,
  Settings,
} from "lucide-react";

export const sidebarMenu = [
  {
    title: "Dashboard",
    url: "/",
    icon: Home,
    active: "dashboard",
  },
  {
    title: "Label",
    url: "/labeling",
    icon: Search,
    active: "label",
  },
  {
    title: "Stats",
    url: "/stats",
    icon: Activity,
    active: "stats",
  },
  {
    title: "Setting",
    url: "/setting",
    icon: Settings,
    active: "setting",
  },

  // {
  //   title: "Pegawai",
  //   icon: BookUser,
  //   active: "pegawai",
  //   subMenu: [
  //     {
  //       title: "Pegawai",
  //       url: "/pegawai/list",
  //       active: "list",
  //     },
  //     {
  //       title: "Rekening Pegawai",
  //       url: "/pegawai/list-rekening",
  //       active: "list-rekening",
  //     },
  //     {
  //       title: "Jabatan",
  //       url: "/pegawai/jabatan",
  //       active: "jabatan",
  //     },
  //     {
  //       title: "Unit",
  //       url: "/pegawai/unit",
  //       active: "unit",
  //     },
  //     {
  //       title: "Kota",
  //       url: "/pegawai/kota",
  //       active: "kota",
  //     },
  //   ],
  // },
  // {
  //   title: "Honor",
  //   icon: Calendar,
  //   active: "honor",
  //   subMenu: [
  //     {
  //       title: "Honor",
  //       url: "/honor/total",
  //       active: "total",
  //     },
  //     {
  //       title: "Program Studi",
  //       url: "/honor/program-studi",
  //       active: "program-studi",
  //     },
  //     {
  //       title: "Fakultas",
  //       url: "/honor/fakultas",
  //       active: "fakultas",
  //     },
  //   ],
  // },
  // {
  //   title: "Penggajian",
  //   icon: Activity,
  //   active: "penggajian",
  //   subMenu: [
  //     {
  //       title: "Tunjangan",
  //       url: "/penggajian/tunjangan",
  //       active: "tunjangan",
  //     },
  //     {
  //       title: "Potongan",
  //       url: "/penggajian/potongan",
  //       active: "potongan",
  //     },
  //     {
  //       title: "Insentif",
  //       url: "/penggajian/insentif",
  //       active: "insentif",
  //     },
  //     {
  //       title: "Lembur",
  //       url: "/penggajian/lembur",
  //       active: "lembur",
  //     },
  //     {
  //       title: "Koperasi",
  //       url: "/penggajian/koperasi",
  //       active: "koperasi",
  //     },
  //     {
  //       title: "BPJS",
  //       url: "/penggajian/bpjs",
  //       active: "bpjs",
  //     },
  //   ],
  // },
  // {
  //   title: "Payroll",
  //   icon: BadgeDollarSign,
  //   active: "payroll",
  //   subMenu: [
  //     {
  //       title: "Generate",
  //       url: "/payroll/generate",
  //       active: "generate",
  //     },
  //     {
  //       title: "Payroll",
  //       url: "/payroll/list",
  //       active: "list",
  //     },
  //     {
  //       title: "Rekap Unit",
  //       url: "/payroll/rekap-unit",
  //       active: "rekap-unit",
  //     },
  //     {
  //       title: "Rekap Honor",
  //       url: "/payroll/rekap-honor",
  //       active: "rekap-honor",
  //     },
  //     {
  //       title: "Rekap Pajak",
  //       url: "/payroll/rekap-pajak",
  //       active: "rekap-pajak",
  //     },
  //     {
  //       title: "Rekap Rekening",
  //       url: "/payroll/rekap-rekening",
  //       active: "rekap-rekening",
  //     },
  //   ],
  // },
  // {
  //   title: "Pengaturan",
  //   icon: Settings,
  //   active: "pengaturan",
  //   subMenu: [
  //     {
  //       title: "User",
  //       url: "/pengaturan/user",
  //       active: "user",
  //     },
  //     {
  //       title: "Role",
  //       url: "/pengaturan/role",
  //       active: "role",
  //     },
  //     {
  //       title: "Gaji Dasar",
  //       url: "/pengaturan/gaji",
  //       active: "gaji",
  //     },
  //   ],
  // },
];
