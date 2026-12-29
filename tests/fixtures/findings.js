// The generic shape fillers don't know how to supply attributable defects.
// Mock unrelated provider tests with explicitly clean reports.
export function clean(report) {
  if(report.cardA) {
    clean(report.cardA);
    clean(report.cardB);
    return report;
  }
  report.findings=[];
  report.slop={score:0,evidence:'No independent execution defects.'};
  report.contextSlop={score:0,removablePercent:{min:0,max:0},evidence:'Each detail serves a distinct function.'};
  return report;
}
export function indexFindings(slop,context) {
  return [
    ...(slop?[{owner:'slop',quote:'A premium masterpiece',impact:'Canned promotional filler breaks immersion.',critical:false}]:[]),
    ...(context?[{owner:'contextSlop',quote:'She is angry. She feels anger.',shorter:'She is angry.',impact:'Repeated wording adds no behavioral guidance.',critical:false}]:[])
  ];
}
export function supportLowScores(report) {
  for(const [id,group] of Object.entries({core:report.core,...report.specialists})){
    for(const [key,c] of Object.entries(group))if(c.score<6)report.findings.push({
      owner:id+'.'+key,quote:'Problem in '+key,impact:'Test limitation for '+key,critical:false
    });
  }
  return report;
}
