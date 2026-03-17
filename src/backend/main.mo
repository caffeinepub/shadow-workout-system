import Runtime "mo:core/Runtime";
import Time "mo:core/Time";
import Text "mo:core/Text";
import Nat "mo:core/Nat";
import Principal "mo:core/Principal";
import Map "mo:core/Map";

actor {
  type WorkoutType = {
    pushups : Nat;
    squats : Nat;
    situps : Nat;
  };

  type UserStats = {
    xp : Nat;
    level : Nat;
    lastWorkoutTime : ?Int;
    totalWorkouts : Nat;
    workoutTypes : WorkoutType;
  };

  let defaultWorkoutType : WorkoutType = {
    pushups = 0;
    squats = 0;
    situps = 0;
  };

  let defaultUserStats : UserStats = {
    xp = 0;
    level = 1;
    lastWorkoutTime = null;
    totalWorkouts = 0;
    workoutTypes = defaultWorkoutType;
  };

  let userStatsMap = Map.empty<Principal, UserStats>();

  func getCurrentStats(user : Principal) : UserStats {
    switch (userStatsMap.get(user)) {
      case (?stats) { stats };
      case (null) { defaultUserStats };
    };
  };

  public shared ({ caller }) func completeWorkout(workoutType : Text) : async () {
    let currentStats = getCurrentStats(caller);
    var newWorkoutTypes = currentStats.workoutTypes;

    switch (workoutType.toLower()) {
      case ("pushups") {
        newWorkoutTypes := {
          pushups = currentStats.workoutTypes.pushups + 1;
          squats = currentStats.workoutTypes.squats;
          situps = currentStats.workoutTypes.situps;
        };
      };
      case ("squats") {
        newWorkoutTypes := {
          pushups = currentStats.workoutTypes.pushups;
          squats = currentStats.workoutTypes.squats + 1;
          situps = currentStats.workoutTypes.situps;
        };
      };
      case ("situps") {
        newWorkoutTypes := {
          pushups = currentStats.workoutTypes.pushups;
          squats = currentStats.workoutTypes.squats;
          situps = currentStats.workoutTypes.situps + 1;
        };
      };
      case (_) { Runtime.trap("Invalid workout type. Please enter 'pushups', 'squats', or 'situps'.") };
    };

    let newStats : UserStats = {
      xp = currentStats.xp + 10;
      level = (currentStats.xp + 10) / 100 + 1;
      lastWorkoutTime = ?Time.now();
      totalWorkouts = currentStats.totalWorkouts + 1;
      workoutTypes = newWorkoutTypes;
    };

    userStatsMap.add(caller, newStats);
  };

  public shared ({ caller }) func getStats() : async UserStats {
    getCurrentStats(caller);
  };
};
