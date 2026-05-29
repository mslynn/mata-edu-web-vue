export const usePracticePageLayout = (resolveStudentView: () => boolean) => {
  const syncPracticePageLayout = () => {
    setPageLayout(resolveStudentView() ? "blank" : "sidebar");
  };

  syncPracticePageLayout();

  watch(resolveStudentView, () => {
    syncPracticePageLayout();
  });
};
