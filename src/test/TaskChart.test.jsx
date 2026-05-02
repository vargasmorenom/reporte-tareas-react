import { vi, describe, it, expect } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import TaskChart from '../components/TaskChart.jsx';

vi.useFakeTimers();

const TASKS = [
  { _id: '1', title: 'A', status: 'pendiente' },
  { _id: '2', title: 'B', status: 'pendiente' },
  { _id: '3', title: 'C', status: 'en progreso' },
  { _id: '4', title: 'D', status: 'completado' },
  { _id: '5', title: 'E', status: 'completado' },
  { _id: '6', title: 'F', status: 'completado' },
];

describe('TaskChart', () => {
  it('muestra el título del gráfico', () => {
    render(<TaskChart tasks={TASKS} />);
    expect(screen.getByText(/distribución de tareas/i)).toBeInTheDocument();
  });

  it('muestra el total de tareas', () => {
    render(<TaskChart tasks={TASKS} />);
    expect(screen.getByText(/6 tareas en total/i)).toBeInTheDocument();
  });

  it('muestra las tres etiquetas de estado', () => {
    render(<TaskChart tasks={TASKS} />);
    // cada etiqueta aparece en la barra y en el resumen (getAllByText)
    expect(screen.getAllByText('Pendiente').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('En Progreso').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Completado').length).toBeGreaterThanOrEqual(1);
  });

  it('muestra los conteos correctos por estado', () => {
    render(<TaskChart tasks={TASKS} />);
    // counts: pendiente=2, en progreso=1, completado=3
    const counts = screen.getAllByText(/^\d+$/);
    const values = counts.map(el => Number(el.textContent));
    expect(values).toContain(2);
    expect(values).toContain(1);
    expect(values).toContain(3);
  });

  it('muestra las tarjetas de resumen para cada estado', () => {
    render(<TaskChart tasks={TASKS} />);
    expect(screen.getByText('2 tareas')).toBeInTheDocument();
    expect(screen.getByText('1 tarea')).toBeInTheDocument();
    expect(screen.getByText('3 tareas')).toBeInTheDocument();
  });

  it('muestra mensaje vacío cuando no hay tareas', () => {
    render(<TaskChart tasks={[]} />);
    expect(screen.getByText(/no hay tareas para graficar/i)).toBeInTheDocument();
  });

  it('no muestra el total cuando no hay tareas', () => {
    render(<TaskChart tasks={[]} />);
    expect(screen.queryByText(/en total/i)).not.toBeInTheDocument();
  });

  it('aplica animación después del timeout', () => {
    const { container } = render(<TaskChart tasks={TASKS} />);

    const barsBeforeAnimation = container.querySelectorAll('.chart-bar');
    barsBeforeAnimation.forEach(bar => {
      expect(bar.style.height).toBe('0%');
    });

    act(() => { vi.runAllTimers(); });

    const barsAfterAnimation = container.querySelectorAll('.chart-bar');
    const heights = [...barsAfterAnimation].map(b => b.style.height);
    expect(heights.some(h => h !== '0%')).toBe(true);
  });

  it('muestra singular "tarea" cuando el total es 1', () => {
    render(<TaskChart tasks={[{ _id: '1', title: 'X', status: 'pendiente' }]} />);
    expect(screen.getByText('1 tarea en total')).toBeInTheDocument();
  });
});
