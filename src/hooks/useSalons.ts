import { useEffect, useState } from "react";
import { api } from "../services";
import type { Salon, SalonQuery, SalonSummary, SlotQuery, TimeSlot } from "../types";

type Status = "loading" | "ready" | "error";

function messageOf(reason: unknown) {
  return reason instanceof Error ? reason.message : "Something went wrong. Try again.";
}

export function useSalonList(query: SalonQuery) {
  const key = JSON.stringify(query);
  const [nonce, setNonce] = useState(0);
  const [status, setStatus] = useState<Status>("loading");
  const [data, setData] = useState<SalonSummary[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    setStatus("loading");
    setError(null);
    api
      .listSalons(JSON.parse(key) as SalonQuery)
      .then((rows) => {
        if (!live) return;
        setData(rows);
        setStatus("ready");
      })
      .catch((reason: unknown) => {
        if (!live) return;
        setError(messageOf(reason));
        setStatus("error");
      });
    return () => {
      live = false;
    };
  }, [key, nonce]);

  return { status, data, error, retry: () => setNonce((value) => value + 1) };
}

export function useSalon(id: string | undefined) {
  const [nonce, setNonce] = useState(0);
  const [status, setStatus] = useState<Status>("loading");
  const [data, setData] = useState<Salon | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let live = true;
    setStatus("loading");
    setError(null);
    api
      .getSalon(id)
      .then((salon) => {
        if (!live) return;
        setData(salon);
        setStatus("ready");
      })
      .catch((reason: unknown) => {
        if (!live) return;
        setError(messageOf(reason));
        setStatus("error");
      });
    return () => {
      live = false;
    };
  }, [id, nonce]);

  return { status, data, error, retry: () => setNonce((value) => value + 1) };
}

export function useSlots(query: SlotQuery | null) {
  const key = query ? JSON.stringify(query) : "";
  const [nonce, setNonce] = useState(0);
  const [status, setStatus] = useState<Status>("loading");
  const [data, setData] = useState<TimeSlot[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!key) {
      setStatus("ready");
      setData([]);
      return;
    }
    let live = true;
    setStatus("loading");
    setError(null);
    api
      .getSlots(JSON.parse(key) as SlotQuery)
      .then((slots) => {
        if (!live) return;
        setData(slots);
        setStatus("ready");
      })
      .catch((reason: unknown) => {
        if (!live) return;
        setError(messageOf(reason));
        setStatus("error");
      });
    return () => {
      live = false;
    };
  }, [key, nonce]);

  return { status, data, error, retry: () => setNonce((value) => value + 1) };
}
