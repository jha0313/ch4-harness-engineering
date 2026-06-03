import { describe, it, expect } from 'vitest';
import { parseHandle } from './parse-handle';

describe('parseHandle', () => {
  it('@ 접두사 핸들을 식별자로 정규화한다', () => {
    expect(parseHandle('@foo')).toEqual({ kind: 'handle', value: 'foo' });
  });

  it('@ 없는 순수 이름도 핸들로 처리한다', () => {
    expect(parseHandle('foo')).toEqual({ kind: 'handle', value: 'foo' });
  });

  it('@handle 형태의 전체 URL에서 핸들을 추출한다', () => {
    expect(parseHandle('https://youtube.com/@foo')).toEqual({
      kind: 'handle',
      value: 'foo',
    });
  });

  it('www·프로토콜·쿼리·트레일링 슬래시가 섞여도 핸들을 추출한다', () => {
    expect(parseHandle('https://www.youtube.com/@foo/?si=abc')).toEqual({
      kind: 'handle',
      value: 'foo',
    });
  });

  it('channel/UC... URL은 channelId로 구분한다', () => {
    expect(parseHandle('https://youtube.com/channel/UC1234567890abcdefghijkl')).toEqual({
      kind: 'channelId',
      value: 'UC1234567890abcdefghijkl',
    });
  });

  it('레거시 c/ 커스텀 URL은 핸들로 처리한다', () => {
    expect(parseHandle('youtube.com/c/foo')).toEqual({ kind: 'handle', value: 'foo' });
  });

  it('레거시 user/ URL도 핸들로 처리한다', () => {
    expect(parseHandle('https://youtube.com/user/foo')).toEqual({
      kind: 'handle',
      value: 'foo',
    });
  });

  it('UC로 시작하는 순수 채널ID를 channelId로 구분한다', () => {
    expect(parseHandle('UC1234567890abcdefghijkl')).toEqual({
      kind: 'channelId',
      value: 'UC1234567890abcdefghijkl',
    });
  });

  it('앞뒤 공백을 제거한다', () => {
    expect(parseHandle('  @foo  ')).toEqual({ kind: 'handle', value: 'foo' });
  });
});
