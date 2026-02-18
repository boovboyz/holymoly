"use client";

import { useQueryStore } from "@/lib/store/query-store";
import {
  getTranslation,
  translateGroup,
  translateDashboard,
  translateWidget,
  translateAgent,
  translateSchedule,
  translateTime,
  translateKnowledge,
  translateDataSource,
  translateCategory,
} from "@/lib/translations";

export function useTranslation() {
  const { language } = useQueryStore();

  const t = (key: string): string => {
    return getTranslation(language, key);
  };

  // Dynamic content translation helpers
  const tGroup = (groupName: string): string =>
    translateGroup(language, groupName);
  const tDashboard = (text: string): string =>
    translateDashboard(language, text);
  const tWidget = (text: string): string => translateWidget(language, text);
  const tAgent = (text: string): string => translateAgent(language, text);
  const tSchedule = (schedule: string): string =>
    translateSchedule(language, schedule);
  const tTime = (timeText: string): string => translateTime(language, timeText);
  const tKnowledge = (text: string): string =>
    translateKnowledge(language, text);
  const tDataSource = (text: string): string =>
    translateDataSource(language, text);
  const tCategory = (category: string): string =>
    translateCategory(language, category);

  return {
    t,
    language,
    tGroup,
    tDashboard,
    tWidget,
    tAgent,
    tSchedule,
    tTime,
    tKnowledge,
    tDataSource,
    tCategory,
  };
}
