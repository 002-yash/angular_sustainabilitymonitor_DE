import { Component, OnInit } from '@angular/core';
import { OwlOptions } from 'ngx-owl-carousel-o';
import teamMembers from '../../../assets/data/teamMembers.json';


@Component({
  selector: 'app-about-us',
  templateUrl: './about-us.component.html',
  styleUrls: ['./about-us.component.css']
})
export class AboutUsComponent implements OnInit {
  customOptions: OwlOptions = {
    loop: true,
    mouseDrag: true,
    touchDrag: true,
    pullDrag: true,
    dots: true,
    navSpeed: 700,
    navText: ['', ''],
    responsive: {
      0: {
        items: 2
      },
      400: {
        items: 3
      },
      740: {
        items: 4
      },
      940: {
        items: 5
      }
    },
    nav: false
  }
  sceneMediaCustomOptions: OwlOptions = {
    loop: true,
    mouseDrag: true,
    touchDrag: true,
    pullDrag: true,
    dots: true,
    navSpeed: 700,
    navText: ['', ''],
    responsive: {
      0: {
        items: 1
      },
      400: {
        items: 2
      },
      740: {
        items: 3
      },
      940: {
        items: 3
      }
    },
    nav: false
  }
  teams: Array<any> = teamMembers;
  sceneMedias: Array<any> = [
    "assets/img/scenes/13.jpeg",
    "assets/img/scenes/10.jpeg",
    "assets/img/scenes/0.jpg",
    "assets/img/scenes/9.jpeg",
    "assets/img/scenes/11.jpeg",
    "assets/img/scenes/00.jpg",
    "assets/img/scenes/1.png",
    "assets/img/scenes/2.jpg",
    "assets/img/scenes/3.jpg",
    "assets/img/scenes/4.jpg",
    "assets/img/scenes/5.jpg",
    "assets/img/scenes/6.jpg",
    "assets/img/scenes/7.jpg",
    "assets/img/scenes/8.jpg",
    "assets/img/scenes/12.jpeg",
  ];

  constructor() { }

  ngOnInit(): void {
  }
}
