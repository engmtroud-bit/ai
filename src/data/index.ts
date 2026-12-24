import { Lecture, LectureId } from '../types';
import { lecture1 } from './lecture1';
import { lecture2 } from './lecture2';
import { lecture3 } from './lecture3';
import { lecture5 } from './lecture5';

export const LECTURES: Lecture[] = [lecture1, lecture2, lecture3, lecture5];

export const LECTURE_MAP: Record<LectureId, Lecture> = {
  lec1: lecture1,
  lec2: lecture2,
  lec3: lecture3,
  lec5: lecture5,
};
