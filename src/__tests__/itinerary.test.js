import { describe, it, expect, beforeEach } from 'vitest';
import { getTrips, getTrip, createTrip, deleteTrip, addDay, renameTrip, setActiveTrip, getActiveTripId } from '../services/itineraryService.js';

const U = 'user-1';
beforeEach(() => localStorage.clear());

describe('itineraryService (localStorage por usuario)', () => {
  it('crea un viaje vacío por defecto', () => {
    const trips = getTrips(U);
    expect(trips).toHaveLength(1);
    expect(trips[0].days).toHaveLength(1);
  });
  it('createTrip lo agrega y lo vuelve activo', () => {
    const t = createTrip(U, 'Fin de semana');
    expect(getActiveTripId(U)).toBe(t.id);
    expect(getTrip(U).title).toBe('Fin de semana');
  });
  it('addDay agrega "Día 2" y persiste', () => {
    const t = addDay(U, getTrip(U), 'Cascadas');
    expect(t.days).toHaveLength(2);
    expect(t.days[1].day).toBe('Día 2');
    expect(getTrip(U).days).toHaveLength(2);
  });
  it('renameTrip ignora títulos vacíos', () => {
    const t = getTrip(U);
    expect(renameTrip(U, t.id, '   ').title).toBe(t.title);
  });
  it('deleteTrip nunca deja al usuario sin viajes', () => {
    const t = getTrip(U);
    const rest = deleteTrip(U, t.id);
    expect(rest).toHaveLength(1);
  });
  it('los viajes de cada usuario están aislados', () => {
    createTrip('a', 'Solo de A');
    expect(getTrips('b').some((x) => x.title === 'Solo de A')).toBe(false);
  });
  it('setActiveTrip cambia el activo', () => {
    const t1 = getTrip(U);
    const t2 = createTrip(U, 'Otro');
    setActiveTrip(U, t1.id);
    expect(getActiveTripId(U)).toBe(t1.id);
    expect(getActiveTripId(U)).not.toBe(t2.id);
  });
});
