import type { AchievementItem } from "@/data/achievements";
import type { Certificate } from "@/data/certificates";
import type { Deployment } from "@/data/deployments";
import type { FlagshipProject } from "@/data/projects";
import type { SkillGroupId, SkillTool } from "@/data/skills";
import type { StaircasePhoto } from "@/data/staircase";
import type { RoomId } from "@/data/tour";

export type InspectionTarget =
  | { kind: "room"; roomId: RoomId }
  | { kind: "certificate"; cert: Certificate }
  | { kind: "certifications-all"; initialCategory?: string }
  | { kind: "deployment"; deployment: Deployment }
  | { kind: "deployments-all" }
  | { kind: "achievement"; achievement: AchievementItem }
  | { kind: "achievements-all" }
  | { kind: "project"; project: FlagshipProject }
  | { kind: "projects-all" }
  | { kind: "skill"; skill: SkillTool }
  | { kind: "skills-all"; initialGroup?: SkillGroupId }
  | { kind: "staircase-photo"; photo: StaircasePhoto }
  | { kind: "resume" }
  | { kind: "contact" }
  | { kind: "about" };
