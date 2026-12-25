import { Lecture, LectureId } from '../types';
import { lecture1 } from './lecture1';
import { lecture2 } from './lecture2';
import { lecture3 } from './lecture3';
import { lecture4 } from './lecture4';
import { lecture5 } from './lecture5';

export const LECTURES: Lecture[] = [lecture1, lecture2, lecture3, lecture4, lecture5];

export const LECTURE_MAP: Record<LectureId, Lecture> = {
  lec1: lecture1,
  lec2: lecture2,
  lec3: lecture3,
  lec4: lecture4,
  lec5: lecture5,
};
