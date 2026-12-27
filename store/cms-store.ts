"use client";

import { create } from "zustand";
export * from "@/lib/cms-defaults";
import { DEFAULT_CMS_DATA, LIST_KEY, type CmsData, type ObjectSection, type ListSection } from "@/lib/cms-defaults";
const cloneDefaults = (): CmsData =>
  JSON.parse(JSON.stringify(DEFAULT_CMS_DATA)) as CmsData;

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

interface CmsState {
  data: CmsData;
  publishedAt: string | null;
  activeSectionId: string;
  setActiveSection: (sectionId: string) => void;
  updateSection: (section: ObjectSection, patch: Record<string, unknown>) => void;
  addListItem: (
    section: ListSection,
    item: Record<string, unknown>,
    defaults?: Record<string, unknown>
  ) => string;
  updateListItem: (
    section: ListSection,
    id: string,
    patch: Record<string, unknown>
  ) => void;
  removeListItem: (section: ListSection, id: string) => void;
  moveListItem: (section: ListSection, id: string, direction: "up" | "down") => void;
  addFooterColumn: () => void;
  updateFooterColumn: (columnId: string, patch: Record<string, unknown>) => void;
  removeFooterColumn: (columnId: string) => void;
  addFooterLink: (columnId: string) => void;
  updateFooterLink: (
    columnId: string,
    linkId: string,
    patch: Record<string, unknown>
  ) => void,
  removeFooterLink: (columnId: string, linkId: string) => void;
  moveFooterLink: (columnId: string, linkId: string, direction: "up" | "down") => void;
  publish: () => void;
  resetData: () => void;
}

export const useCmsStore = create<CmsState>()(
    (set) => ({
      data: cloneDefaults(),
      publishedAt: null,
      activeSectionId: "hero",

      setActiveSection: (sectionId) => set({ activeSectionId: sectionId }),

      updateSection: (section, patch) =>
        set((state) => ({
          data: {
            ...state.data,
            [section]: {
              ...(state.data[section] as unknown as Record<string, unknown>),
              ...patch,
            },
          },
        })),

      addListItem: (section, item, defaults = {}) => {
        const listKey = LIST_KEY[section];
        const id = (item.id as string) || makeId(section);
        const nextItem = { ...defaults, ...item, id };
        set((state) => {
          const sectionData = state.data[section] as unknown as Record<string, unknown>;
          const list = Array.isArray(sectionData[listKey])
            ? (sectionData[listKey] as Array<Record<string, unknown>>)
            : [];
          return {
            data: {
              ...state.data,
              [section]: {
                ...sectionData,
                [listKey]: [...list, nextItem],
              },
            },
          };
        });
        return id;
      },

      updateListItem: (section, id, patch) =>
        set((state) => {
          const listKey = LIST_KEY[section];
          const sectionData = state.data[section] as unknown as Record<string, unknown>;
          const list = Array.isArray(sectionData[listKey])
            ? (sectionData[listKey] as Array<Record<string, unknown>>)
            : [];
          return {
            data: {
              ...state.data,
              [section]: {
                ...sectionData,
                [listKey]: list.map((entry) =>
                  entry.id === id ? { ...entry, ...patch } : entry
                ),
              },
            },
          };
        }),

      removeListItem: (section, id) =>
        set((state) => {
          const listKey = LIST_KEY[section];
          const sectionData = state.data[section] as unknown as Record<string, unknown>;
          const list = Array.isArray(sectionData[listKey])
            ? (sectionData[listKey] as Array<Record<string, unknown>>)
            : [];
          return {
            data: {
              ...state.data,
              [section]: {
                ...sectionData,
                [listKey]: list.filter((entry) => entry.id !== id),
              },
            },
          };
        }),

      moveListItem: (section, id, direction) =>
        set((state) => {
          const listKey = LIST_KEY[section];
          const sectionData = state.data[section] as unknown as Record<string, unknown>;
          const list = Array.isArray(sectionData[listKey])
            ? [...(sectionData[listKey] as Array<Record<string, unknown>>)]
            : [];
          const index = list.findIndex((entry) => entry.id === id);
          if (index < 0) return state;
          const target = direction === "up" ? index - 1 : index + 1;
          if (target < 0 || target >= list.length) return state;
          [list[index], list[target]] = [list[target], list[index]];
          return {
            data: {
              ...state.data,
              [section]: {
                ...sectionData,
                [listKey]: list,
              },
            },
          };
        }),

      addFooterColumn: () =>
        set((state) => ({
          data: {
            ...state.data,
            footer: {
              ...state.data.footer,
              columns: [
                ...state.data.footer.columns,
                { id: makeId("col"), title: "New Column", links: [] },
              ],
            },
          },
        })),

      updateFooterColumn: (columnId, patch) =>
        set((state) => ({
          data: {
            ...state.data,
            footer: {
              ...state.data.footer,
              columns: state.data.footer.columns.map((column) =>
                column.id === columnId ? { ...column, ...patch } : column
              ),
            },
          },
        })),

      removeFooterColumn: (columnId) =>
        set((state) => ({
          data: {
            ...state.data,
            footer: {
              ...state.data.footer,
              columns: state.data.footer.columns.filter((column) => column.id !== columnId),
            },
          },
        })),

      addFooterLink: (columnId) =>
        set((state) => ({
          data: {
            ...state.data,
            footer: {
              ...state.data.footer,
              columns: state.data.footer.columns.map((column) =>
                column.id === columnId
                  ? {
                      ...column,
                      links: [
                        ...column.links,
                        {
                          id: makeId("fl"),
                          label: "New Link",
                          href: "#",
                          visible: true,
                        },
                      ],
                    }
                  : column
              ),
            },
          },
        })),

      updateFooterLink: (columnId, linkId, patch) =>
        set((state) => ({
          data: {
            ...state.data,
            footer: {
              ...state.data.footer,
              columns: state.data.footer.columns.map((column) =>
                column.id === columnId
                  ? {
                      ...column,
                      links: column.links.map((link) =>
                        link.id === linkId ? { ...link, ...patch } : link
                      ),
                    }
                  : column
              ),
            },
          },
        })),

      removeFooterLink: (columnId, linkId) =>
        set((state) => ({
          data: {
            ...state.data,
            footer: {
              ...state.data.footer,
              columns: state.data.footer.columns.map((column) =>
                column.id === columnId
                  ? { ...column, links: column.links.filter((link) => link.id !== linkId) }
                  : column
              ),
            },
          },
        })),

      moveFooterLink: (columnId, linkId, direction) =>
        set((state) => ({
          data: {
            ...state.data,
            footer: {
              ...state.data.footer,
              columns: state.data.footer.columns.map((column) => {
                if (column.id !== columnId) return column;
                const links = [...column.links];
                const index = links.findIndex((link) => link.id === linkId);
                if (index < 0) return column;
                const target = direction === "up" ? index - 1 : index + 1;
                if (target < 0 || target >= links.length) return column;
                [links[index], links[target]] = [links[target], links[index]];
                return { ...column, links };
              }),
            },
          },
        })),

      publish: () => set({ publishedAt: new Date().toISOString() }),

      resetData: () =>
        set({
          data: cloneDefaults(),
          publishedAt: null,
        }),
    })
);
