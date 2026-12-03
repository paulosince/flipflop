export function createNavigation({setView,setFilter}) {
  function navigate(view) {
    document.querySelector('#auth-modal').hidden = true;
    if (!view) return;
    setView(view);
    document.querySelector('.main-content').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  
  function setPostFilter(filter) {
    setFilter(filter);
  }
  return {navigate,setPostFilter};
}
