document.addEventListener("DOMContentLoaded",function(){const style=document.createElement("style");style.textContent=`
        .leakproof-slider {
            opacity: 0;
            transform: translateX(100%);
            transition: opacity 0.5s ease, transform 0.5s ease;
        }
        .leakproof-slider.show {
            opacity: 1;
            transform: translateX(0);
        }
    `,document.head.appendChild(style);const leakproofLink=document.querySelector(".leakproof-link"),leakproofSlider=document.querySelector(".leakproof-slider"),leakproofClose=document.querySelector(".leakproof-close");if(!leakproofLink||!leakproofSlider)return;function closeSlider(){leakproofSlider.classList.remove("show"),setTimeout(()=>{leakproofSlider.style.display="none"},500)}leakproofLink.addEventListener("click",function(event){event.preventDefault(),leakproofSlider.style.display==="none"||!leakproofSlider.style.display?(leakproofSlider.style.display="block",leakproofSlider.offsetWidth,leakproofSlider.classList.add("show")):closeSlider()}),leakproofClose&&leakproofClose.addEventListener("click",function(event){event.preventDefault(),closeSlider()}),document.addEventListener("click",function(event){const isClickInsideSlider=leakproofSlider.contains(event.target),isClickOnLink=leakproofLink.contains(event.target),isClickOnClose=leakproofClose&&leakproofClose.contains(event.target);!isClickInsideSlider&&!isClickOnLink&&!isClickOnClose&&leakproofSlider.classList.contains("show")&&closeSlider()});const observer=new MutationObserver(function(mutations,obs){const absorbencyLegend2=document.querySelector('legend[data-name="Absorbency"]');absorbencyLegend2&&(absorbencyLegend2.insertAdjacentElement("afterend",leakproofLink),leakproofLink.style.display="block",console.log("Absorbency exists, leakproof link moved"),obs.disconnect())});observer.observe(document.body,{childList:!0,subtree:!0});const absorbencyLegend=document.querySelector('legend[data-name="Absorbency"]');absorbencyLegend?(absorbencyLegend.insertAdjacentElement("afterend",leakproofLink),leakproofLink.style.display="block",console.log("Absorbency exists, leakproof link moved"),observer.disconnect()):leakproofLink.style.display="none"});
//# sourceMappingURL=/s/files/1/0921/0347/5547/t/137/assets/product.js.map
