import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface WorkoutType {
    squats: bigint;
    pushups: bigint;
    situps: bigint;
}
export interface UserStats {
    xp: bigint;
    workoutTypes: WorkoutType;
    totalWorkouts: bigint;
    level: bigint;
    lastWorkoutTime?: bigint;
}
export interface backendInterface {
    completeWorkout(workoutType: string): Promise<void>;
    getStats(): Promise<UserStats>;
}
