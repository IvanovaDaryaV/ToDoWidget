export interface Task{
    id: number,
    title: string,
    createdAt: string,
    taskDate: string,
    isCompleted: boolean,
    completedAt: string | null
}