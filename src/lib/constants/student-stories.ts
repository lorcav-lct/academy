/**
 * Student video feedback for the home "Stories" section (vertical 9:16 videos
 * hosted on Mux). Add an entry per video once it's uploaded to Mux.
 *
 * While this list is empty the section is hidden in production; on test/staging
 * it renders clearly-labelled placeholder slots so the layout can be reviewed.
 */
export interface StudentStory {
  /** Stable id (slug of the student's name). */
  id: string;
  /** Full name as approved by the student. */
  name: string;
  /** Short role line, e.g. "Personal Trainer · Milano". */
  role: string;
  /** Cohort number the student attended, e.g. "01". */
  cohort: string;
  /** One-line quote shown over the video (approved by the student). */
  quote: string;
  muxPlaybackId: string;
  /** Second of the video used as poster frame. */
  posterTime?: number;
}

export const STUDENT_STORIES: StudentStory[] = [];

export function muxPoster(
  story: Pick<StudentStory, "muxPlaybackId" | "posterTime">,
) {
  const time = story.posterTime ?? 1;
  return `https://image.mux.com/${story.muxPlaybackId}/thumbnail.webp?width=540&height=960&fit_mode=smartcrop&time=${time}`;
}
