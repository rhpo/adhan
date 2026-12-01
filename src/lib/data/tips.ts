import type { Component } from "svelte";
import NoPhoneIcon from "#lib/icons/NoPhoneIcon.svelte";

export interface TipItem {
  title: string;
  subtitle?: string;
  icon?: Component<{ size?: number }>;
  image?: string;
}

export const tips: TipItem[] = [
  {
    title: "يُرجى إغلاق الهاتف أو وضعه على الصامت",
    subtitle: "حافظ على هدوء المسجد وخشوع المصلين",
    icon: NoPhoneIcon,
  },
  {
    title: "أقيموا الصفوف وسُدّوا الخلل",
    subtitle: "تراصّوا وتقاربوا قبل بدء الصلاة",
    image: "/saff.jpg",
  },
  {
    title: "اخفض صوتك في المسجد",
    subtitle: "احتراماً للمصلين وقارئي القرآن",
  },
  {
    title: "ضع حذاءك في المكان المخصص",
    subtitle: "ساهم في نظافة وترتيب مدخل المسجد",
  },
];
