export type TaskStatus = 'pending' | 'inProgress' | 'done'

interface CardProps {
  title: string
  status: TaskStatus
  time: string
  onStart: () => void
  onFinish: () => void
  onDelete: () => void
}

const statusLabels: Record<TaskStatus, string> = {
  pending: 'Pending',
  inProgress: 'In Progress',
  done: 'Done',
}

export const Card = ({ title, status, time, onStart, onFinish, onDelete }: CardProps) => {
  return (
    <article className={`card card--${status}`}>
      <header className="card__header">
        <div>
          <h2>{title}</h2>
          <p className="card__status">{statusLabels[status]}</p>
        </div>
        <span className="card__time">{time}</span>
      </header>

      <div className="card__actions">
        {status === 'pending' && (
          <button className="card__button" onClick={onStart} type="button">
            Iniciar
          </button>
        )}
        {status === 'inProgress' && (
          <button className="card__button" onClick={onFinish} type="button">
            Finalizar
          </button>
        )}
        <button className="card__button card__button--ghost" onClick={onDelete} type="button">
          Eliminar
        </button>
      </div>
    </article>
  )
}